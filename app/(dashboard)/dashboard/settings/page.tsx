import type { Metadata } from "next";
import { SettingsView } from "@/components/dashboard/modules/SettingsView";

export const metadata: Metadata = {
    title: "Settings — MediFlow",
};

export default function SettingsPage() {
    return <SettingsView />;
}
