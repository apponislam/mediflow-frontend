import type { Metadata } from "next";
import { PublicBranchesView } from "@/components/public/PublicBranchesView";

export const metadata: Metadata = {
    title: "Branches — MediFlow",
    description: "Find MediFlow healthcare and diagnostic center locations and contact details.",
};

export default function PublicBranchesPage() {
    return <PublicBranchesView />;
}
