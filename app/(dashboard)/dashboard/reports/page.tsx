import type { Metadata } from "next";
import { ReportsView } from "@/components/dashboard/modules/ReportsView";

export const metadata: Metadata = {
    title: "My reports — MediFlow",
};

export default function ReportsPage() {
    return <ReportsView />;
}
