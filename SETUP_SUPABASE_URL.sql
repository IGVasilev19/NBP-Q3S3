CREATE TABLE IF NOT EXISTS public.supabase_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO public.supabase_config (key, value)
VALUES ('project_url', 'https://neqirwmqwrlprzlpcjom.supabase.co')
ON CONFLICT (key) 
DO UPDATE SET value = EXCLUDED.value, updated_at = NOW();
