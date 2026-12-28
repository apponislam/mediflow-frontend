import type { Metadata } from "next";
import { OverviewContent } from "@/components/dashboard/overview-content";

export const metadata: Metadata = {
    title: "Dashboard — MediFlow",
    description: "MediFlow role-based healthcare and diagnostic workspace.",
};

export default function DashboardPage() {
    return <OverviewContent />;
}
