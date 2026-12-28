import type { Metadata } from "next";
import { AuditLogsView } from "@/components/dashboard/modules/AuditLogsView";

export const metadata: Metadata = {
    title: "Audit logs — MediFlow",
};

export default function AuditLogsPage() {
    return <AuditLogsView />;
}
