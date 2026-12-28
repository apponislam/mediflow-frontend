import type { Metadata } from "next";
import { DoctorsView } from "@/components/dashboard/modules/DoctorsView";

export const metadata: Metadata = {
    title: "Doctors — MediFlow",
};

export default function DoctorsPage() {
    return <DoctorsView />;
}
