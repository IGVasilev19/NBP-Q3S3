"use client";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Maintenance, Mechanic, Mold } from "@/types/supabase";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { fetchAllMolds } from "@/lib/supabase/fetchMolds";
import { fetchMechanics } from "@/lib/supabase/fetchMechanics";
import LineDividedTabs from "../LineDividedTabs";
import PlanMaintenanceForm from "./PlanMaintenanceForm";

interface Props {
  formData: Partial<Omit<Maintenance, "id" | "status">>;
  onCreatedNewPlanning: () => void;
}

export default function CreatePlanDialog(props: Props) {
  const [molds, setMolds] = useState<Mold[]>([]);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [isOpened, setIsOpened] = useState<boolean>(false);
  const [isManual, setIsManual] = useState<boolean>(true);

  function handleOpenedChange(open: boolean) {
    setIsOpened(open);
  }

  useEffect(() => {
    fetchAllMolds().then((fetchedMolds) => setMolds(fetchedMolds));
    fetchMechanics().then((mechanics) => setMechanics(mechanics));
  }, []);

  const tabContent = [
    {
      name: "Matrijs",
      value: "matrijs",
      content: (
        <PlanMaintenanceForm
          isManual={isManual}
          setIsManual={setIsManual}
          setIsOpened={setIsOpened}
          formData={props.formData}
          onCreatedNewPlanning={props.onCreatedNewPlanning}
        />
      ),
    },
    {
      name: "Machine",
      value: "machine",
      content: (
        <PlanMaintenanceForm
          isManual={isManual}
          setIsManual={setIsManual}
          setIsOpened={setIsOpened}
          formData={props.formData}
          onCreatedNewPlanning={props.onCreatedNewPlanning}
          isFormForMold={false}
        />
      ),
    },
  ];

  return (
    <Dialog open={isOpened} onOpenChange={handleOpenedChange}>
      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      <DialogTrigger className="button">
        <Plus size={20} /> Onderhoud plannen
      </DialogTrigger>
      <DialogContent className={"rounded-xl"}>
        <DialogTitle>Onderhoud plannen</DialogTitle>
        <div className={"w-full h-full"}>
          <LineDividedTabs tabContent={tabContent} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
