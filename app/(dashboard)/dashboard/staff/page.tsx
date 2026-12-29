import type { Metadata } from "next";
import { StaffView } from "@/components/dashboard/modules/StaffView";

export const metadata: Metadata = {
    title: "Staff — MediFlow",
};

export default function StaffPage() {
    return <StaffView />;
}
