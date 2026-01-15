CREATE OR REPLACE FUNCTION notify_corrective_maintenance()
RETURNS TRIGGER AS $$
DECLARE
  query_url TEXT;
  response TEXT;
  mechanic_name TEXT;
  mold_name TEXT;
BEGIN
  IF NEW.maintenance_type != 'Corrective' THEN
    RETURN NEW;
  END IF;

  SELECT name INTO mechanic_name
  FROM i_mechanics
  WHERE id = NEW.assigned_to;

  SELECT mold_name INTO mold_name
  FROM v_molds
  WHERE mold_id = NEW.mold_id;

  query_url := 'https://neqirwmqwrlprzlpcjom.supabase.co/functions/v1/new_maintenance?' ||
               'id=' || url_encode(NEW.id::text) || '&' ||
               'maintenance_type=' || url_encode(NEW.maintenance_type) || '&' ||
               'planned_date=' || url_encode(NEW.planned_date::text) || '&' ||
               'description=' || url_encode(COALESCE(NEW.description, '')) || '&' ||
               'maintenance_action=' || url_encode(COALESCE(NEW.maintenance_action, '')) || '&' ||
               'mechanic_name=' || url_encode(COALESCE(mechanic_name, '')) || '&' ||
               'resource_name=' || url_encode(COALESCE(mold_name, ''));

  BEGIN
    response := http_get(query_url);
    RAISE NOTICE 'Maintenance notification sent for ID: %, Response: %', NEW.id, response;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'Failed to send maintenance notification for ID: %, Error: %', NEW.id, SQLERRM;
  END;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

