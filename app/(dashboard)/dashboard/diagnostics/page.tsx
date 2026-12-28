import type { Metadata } from "next";
import { DiagnosticsView } from "@/components/dashboard/modules/DiagnosticsView";

export const metadata: Metadata = {
    title: "Test catalog — MediFlow",
};

export default function DiagnosticsPage() {
    return <DiagnosticsView />;
}
