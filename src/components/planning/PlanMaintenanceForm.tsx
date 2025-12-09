import { formatDateToISO } from "@/lib/utils";
import { Machine, Maintenance, Mechanic, Mold } from "@/types/supabase";
import { Input } from "../ui/input";
import { Plus } from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { insertNewMaintenance } from "@/lib/supabase/insertNewMaintenance";
import { toast } from "react-toastify";
import { insertNewMoldMaintenanceMilestone } from "@/lib/supabase/insertNewMoldMaintenanceMilestone";

import { fetchAllMolds } from "@/lib/supabase/fetchMolds";
import { fetchMechanics } from "@/lib/supabase/fetchMechanics";
import { fetchMachines } from "@/lib/supabase/fetchMachines";

interface PlanMaintenanceFormProps {
  isManual: boolean;
  setIsManual: (isManual: boolean) => void;
  setIsOpened: (isOpened: boolean) => void;
  formData: Partial<Omit<Maintenance, "id" | "status">>;
  onCreatedNewPlanning: () => void;

  isFormForMold?: boolean;
}

const PlanMaintenanceForm = ({
  isManual,
  setIsManual,
  setIsOpened,
  formData,
  onCreatedNewPlanning,

  isFormForMold = true,
}: PlanMaintenanceFormProps) => {
  const [maintenanceForm, setMaintenanceForm] =
    useState<
      Partial<Omit<Maintenance, "id" | "status"> & { lifespan: number }>
    >(formData);

  const [molds, setMolds] = useState<Mold[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (isManual) {
      insertNewMaintenance(
        maintenanceForm as Required<Omit<Maintenance, "id" | "status">>,
      )
        .then(() => {
          toast("Onderhoud is ingepland.", { type: "success" });
          setIsOpened(false);
          onCreatedNewPlanning();
        })
        .catch((reason: Error) => {
          toast("Kon onderhoud niet inplannen.", { type: "error" });
          console.log(reason);
        });
    } else {
      insertNewMoldMaintenanceMilestone(
        maintenanceForm.resource_id!,
        maintenanceForm.lifespan!,
      )
        .then(() => {
          toast("Milestone is ingesteld.", { type: "success" });
          setIsOpened(false);
        })
        .catch((reason: Error) => {
          toast("Kon milestone niet instellen.", { type: "error" });
          console.log(reason);
        });
    }
  }

  function updateFormValue(
    e:
      | ChangeEvent<HTMLInputElement>
      | ChangeEvent<HTMLSelectElement>
      | ChangeEvent<HTMLTextAreaElement>,
  ) {
    setMaintenanceForm({
      ...maintenanceForm,
      [e.target.name]: isNaN(Number(e.target.value))
        ? e.target.value
        : Number(e.target.value),
    });
  }

  useEffect(() => {
    if (isFormForMold)
      fetchAllMolds().then((fetchedMolds) => setMolds(fetchedMolds));
    else
      fetchMachines().then((fetchedMachines) => {
        setMachines(fetchedMachines);
      });

    fetchMechanics().then((mechanics) => setMechanics(mechanics));
  }, []);

  return (
    <form className="" onSubmit={handleSubmit}>
      <div className={"flex flex-col z-form items-center gap-3 w-full"}>
        <div className={"grid grid-cols-2 gap-2 w-full h-max"}>
          <button
            type={"button"}
            onClick={() => setIsManual(true)}
            className={isManual ? "method-btn method-btn-select" : "method-btn"}
          >
            Handmatig
          </button>
          <button
            type={"button"}
            onClick={() => setIsManual(false)}
            className={
              !isManual ? "method-btn method-btn-select" : "method-btn"
            }
          >
            Voorspellend
          </button>
        </div>

        <div
          className={`grid grid-cols-2 items-center gap-3 w-full ${isManual ? "" : "hidden"}`}
        >
          <span className={"text-sm font-semibold"}>Datum</span>
          <Input
            disabled={!isManual}
            required
            type={"datetime-local"}
            min={formatDateToISO(new Date(Date.now()))}
            name="planned_date"
            onChange={updateFormValue}
          />
        </div>

        <div className={"grid grid-cols-2 items-center gap-3 w-full"}>
          <span className={"text-sm font-semibold"}>
            {isFormForMold ? "Matrijs" : "Machines"}
          </span>
          <select
            required
            defaultValue={""}
            name="resource_id"
            onChange={updateFormValue}
          >
            <option value="" disabled>
              Selecteer een optie
            </option>
            {isFormForMold
              ? molds.map((m, index) => (
                  <option value={m.mold_id} key={index}>
                    {m.mold_name || m.mold_id}

                    {/* Shots */}
                    {` (${m.total_shots} shots)`}
                  </option>
                ))
              : machines.map((m, index) => (
                  <option value={m.machine_id} key={index}>
                    {m.machine_name || m.machine_id}

                    {/* Shots */}
                    {` (${m.total_shots} shots)`}
                  </option>
                ))}
          </select>
        </div>

        <div
          className={`grid grid-cols-2 items-center gap-3 w-full ${!isManual ? "" : "hidden"}`}
        >
          <span className={"text-sm font-semibold"}>Levensduur</span>
          <Input
            disabled={isManual}
            required
            type={"number"}
            min={0}
            name="lifespan"
            onChange={updateFormValue}
          />
        </div>

        <div
          className={`grid grid-cols-2 items-center gap-3 w-full ${isManual ? "" : "hidden"}`}
        >
          <span className={"text-sm font-semibold"}>Onderhoudstype</span>
          <select
            disabled={!isManual}
            defaultValue={""}
            required
            name="maintenance_type"
            onChange={updateFormValue}
          >
            <option value="" disabled>
              Selecteer een optie
            </option>
            <option value={"Preventative"}>Preventief</option>
            <option value={"Corrective"}>Correctief</option>
          </select>
        </div>

        <div
          className={`grid grid-cols-2 items-center gap-3 w-full ${isManual ? "" : "hidden"}`}
        >
          <span className={"text-sm font-semibold"}>Onderhoudsactie</span>
          <select
            disabled={!isManual}
            defaultValue={""}
            required
            name="maintenance_action"
            onChange={updateFormValue}
          >
            <option value="" disabled>
              Selecteer een optie
            </option>
            <option>Kalibreren</option>
            <option>Poetsen</option>
            <option>Inspecteren</option>
            <option>Smeren</option>
            <option>Koelingskanalen controleren</option>
            <option>Spuitneus reinigen</option>
            <option>Bevestigingen aanspannen</option>
            <option>Hot-runner controleren</option>
            <option>Polijsten</option>
            <option>Afdichtingen vervangen</option>
            <option>Sluitkracht testen</option>
            <option>Geleiders reviseren</option>
            <option>Elektrische aansluitingen inspecteren</option>
            <option>Ontgassen</option>
            <option>Uitlijning controleren</option>
            <option>Slijtstrippen vervangen</option>
            <option>Temperatuurzones controleren</option>
          </select>
        </div>

        <div
          className={`grid grid-cols-2 items-center gap-3 ${isManual ? "" : "hidden"}`}
        >
          <span className={"text-sm font-semibold"}>Beschrijving</span>
          <input
            disabled={!isManual}
            type="text"
            required
            name="description"
            onChange={updateFormValue}
          />
        </div>

        <div
          className={`grid grid-cols-2 items-center gap-3 ${isManual ? "" : "hidden"}`}
        >
          <span className={"text-sm font-semibold"}>Monteur</span>
          <select
            disabled={!isManual}
            defaultValue={""}
            required
            name="assigned_to"
            onChange={updateFormValue}
          >
            <option value="" disabled>
              Selecteer een optie
            </option>
            {mechanics.map((mechanic) => (
              <option value={mechanic.id} key={mechanic.id}>
                {mechanic.name} ({mechanic.specialization})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={"w-full flex mt-4"}>
        <button type={"submit"} className="ml-auto button">
          <Plus size={20} /> Plannen
        </button>
      </div>
    </form>
  );
};

export default PlanMaintenanceForm;
