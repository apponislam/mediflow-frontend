import type { Metadata } from "next";
import { PublicReportsView } from "@/components/public/PublicReportsView";

export const metadata: Metadata = {
    title: "Lab Reports — MediFlow",
    description: "Access and download verified diagnostic reports securely.",
};

export default function PublicReportsPage() {
    return <PublicReportsView />;
}
