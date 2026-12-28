import type { Metadata } from "next";
import { QueueView } from "@/components/dashboard/modules/QueueView";

export const metadata: Metadata = {
    title: "Live queue — MediFlow",
};

export default function QueuePage() {
    return <QueueView />;
}
