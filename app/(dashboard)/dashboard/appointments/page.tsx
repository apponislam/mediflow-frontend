import type { Metadata } from "next";
import { AppointmentsView } from "@/components/dashboard/modules/AppointmentsView";

export const metadata: Metadata = {
    title: "Appointments — MediFlow",
};

export default function AppointmentsPage() {
    return <AppointmentsView />;
}
