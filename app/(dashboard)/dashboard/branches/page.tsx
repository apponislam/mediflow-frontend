import type { Metadata } from "next";
import { BranchesView } from "@/components/dashboard/modules/BranchesView";

export const metadata: Metadata = {
    title: "Branches — MediFlow",
};

export default function BranchesPage() {
    return <BranchesView />;
}
