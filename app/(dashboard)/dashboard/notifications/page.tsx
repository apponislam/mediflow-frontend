import type { Metadata } from "next";
import { NotificationsView } from "@/components/dashboard/modules/NotificationsView";

export const metadata: Metadata = {
    title: "Notifications — MediFlow",
};

export default function NotificationsPage() {
    return <NotificationsView />;
}
