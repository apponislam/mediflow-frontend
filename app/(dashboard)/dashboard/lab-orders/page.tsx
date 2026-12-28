import type { Metadata } from "next";
import { LabOrdersView } from "@/components/dashboard/modules/LabOrdersView";

export const metadata: Metadata = {
    title: "Lab orders — MediFlow",
};

export default function LabOrdersPage() {
    return <LabOrdersView />;
}
