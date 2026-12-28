import type { Metadata } from "next";
import { PatientsView } from "@/components/dashboard/modules/PatientsView";

export const metadata: Metadata = {
    title: "Patients — MediFlow",
};

export default function PatientsPage() {
    return <PatientsView />;
}
