import type { Metadata } from "next";
import { PublicDiagnosticsView } from "@/components/public/PublicDiagnosticsView";

export const metadata: Metadata = {
    title: "Diagnostics — MediFlow",
    description: "Browse diagnostic tests, sample types, turnaround times, and pricing.",
};

export default function PublicDiagnosticsPage() {
    return <PublicDiagnosticsView />;
}
