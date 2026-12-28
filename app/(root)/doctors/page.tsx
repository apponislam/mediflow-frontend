import type { Metadata } from "next";
import { PublicDoctorsView } from "@/components/public/PublicDoctorsView";

export const metadata: Metadata = {
    title: "Doctors — MediFlow",
    description: "Find specialists across MediFlow branches and book available slots.",
};

export default function PublicDoctorsPage() {
    return <PublicDoctorsView />;
}
