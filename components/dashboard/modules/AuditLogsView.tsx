"use client";

import { useState } from "react";
import {
    useGetAuditLogsQuery,
    type AuditAction,
    type TAuditLog,
} from "@/redux/features/auditLog/auditLogApi";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";
import { DataTable, type DataColumn } from "../shared/DataTable";
import { Pagination } from "../shared/Pagination";
import { Modal } from "../shared/Modal";
import { formatDateTime, formatLabel } from "../shared/format";

const ACTIONS: AuditAction[] = [
    "CREATE",
    "UPDATE",
    "DELETE",
    "STATUS_CHANGE",
    "APPROVE",
    "REJECT",
    "ACCESS_SENSITIVE",
    "LOGIN",
    "LOGOUT",
    "PAYMENT",
    "REFUND",
    "SCHEDULE_OVERRIDE",
];

export function AuditLogsView() {
    const [page, setPage] = useState(1);
    const [action, setAction] = useState<AuditAction | "">("");
    const [entity, setEntity] = useState("");
    const [selected, setSelected] = useState<TAuditLog | null>(null);

    const { data, isLoading, isError } = useGetAuditLogsQuery({
        page,
        limit: 20,
        ...(action ? { action } : {}),
        ...(entity.trim() ? { entity: entity.trim() } : {}),
    });

    const columns: DataColumn<TAuditLog>[] = [
        {
            key: "time",
            header: "Timestamp",
            cell: (row) => (
                <span className="tabular-nums text-[12.5px] whitespace-nowrap text-muted-foreground">
                    {formatDateTime(row.createdAt)}
                </span>
            ),
        },
        {
            key: "action",
            header: "Action",
            cell: (row) => (
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11.5px] font-medium whitespace-nowrap text-foreground">
                    {formatLabel(row.action)}
                </span>
            ),
        },
        {
            key: "entity",
            header: "Entity",
            cell: (row) => (
                <div>
                    <p className="font-medium text-foreground">{row.entity}</p>
                    <p className="font-mono text-[11.5px] text-muted-foreground">
                        {row.entityId?.slice(0, 8) || "—"}
                    </p>
                </div>
            ),
        },
        {
            key: "actor",
            header: "Actor",
            cell: (row) => (
                <div>
                    <p className="font-medium text-foreground">{row.user?.name || "System"}</p>
                    <p className="text-[12px] text-muted-foreground">
                        {row.branch?.name || row.user?.role || ""}
                    </p>
                </div>
            ),
        },
        {
            key: "reason",
            header: "Reason",
            cell: (row) => (
                <span className="text-muted-foreground">{row.reason || "—"}</span>
            ),
        },
        {
            key: "details",
            header: "",
            className: "text-right",
            cell: (row) => (
                <button
                    type="button"
                    onClick={() => setSelected(row)}
                    className="cursor-pointer rounded-lg border border-border px-2.5 py-1 text-[12px] font-medium text-foreground hover:bg-muted"
                >
                    Inspect
                </button>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Operations"
                title="Audit logs"
                description="Immutable, read-only trail of logins, clinical changes, approvals, and financial actions."
            />

            {isError && <FormAlert variant="error">Could not load audit logs.</FormAlert>}

            <div className="flex flex-wrap items-center gap-3">
                <select
                    value={action}
                    onChange={(e) => {
                        setAction(e.target.value as AuditAction | "");
                        setPage(1);
                    }}
                    aria-label="Filter by action"
                    className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                >
                    <option value="">All actions</option>
                    {ACTIONS.map((item) => (
                        <option key={item} value={item}>
                            {formatLabel(item)}
                        </option>
                    ))}
                </select>
                <input
                    type="text"
                    value={entity}
                    onChange={(e) => {
                        setEntity(e.target.value);
                        setPage(1);
                    }}
                    placeholder="Entity filter (e.g. User, Invoice)"
                    aria-label="Filter by entity"
                    className="h-10 w-60 rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground placeholder:text-muted-foreground/70"
                />
            </div>

            <DataTable
                columns={columns}
                data={data?.data ?? []}
                rowKey={(row) => row.id}
                loading={isLoading}
                emptyMessage="No audit log entries match these filters."
            />

            <Pagination meta={data?.meta} page={page} onPageChange={setPage} />

            <Modal
                open={Boolean(selected)}
                title={selected ? `${formatLabel(selected.action)} · ${selected.entity}` : "Audit entry"}
                description={selected ? formatDateTime(selected.createdAt) : undefined}
                onClose={() => setSelected(null)}
                maxWidthClass="max-w-2xl"
            >
                {selected && (
                    <div className="space-y-4 text-[13.5px]">
                        <dl className="grid gap-3 rounded-xl border border-border bg-background p-4 sm:grid-cols-2">
                            <div>
                                <dt className="text-[11.5px] text-muted-foreground uppercase">Actor</dt>
                                <dd className="font-medium text-foreground">
                                    {selected.user?.name || "System"} ({selected.user?.role || "N/A"})
                                </dd>
                            </div>
                            <div>
                                <dt className="text-[11.5px] text-muted-foreground uppercase">IP address</dt>
                                <dd className="font-mono text-foreground">{selected.ipAddress || "—"}</dd>
                            </div>
                        </dl>
                        {selected.oldValues && (
                            <div>
                                <p className="mb-1.5 text-[12px] font-medium text-muted-foreground uppercase">
                                    Previous values
                                </p>
                                <pre className="overflow-x-auto rounded-xl border border-border bg-background p-3 font-mono text-[12px] text-foreground">
                                    {JSON.stringify(selected.oldValues, null, 2)}
                                </pre>
                            </div>
                        )}
                        {selected.newValues && (
                            <div>
                                <p className="mb-1.5 text-[12px] font-medium text-muted-foreground uppercase">
                                    New values
                                </p>
                                <pre className="overflow-x-auto rounded-xl border border-border bg-background p-3 font-mono text-[12px] text-foreground">
                                    {JSON.stringify(selected.newValues, null, 2)}
                                </pre>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
}
