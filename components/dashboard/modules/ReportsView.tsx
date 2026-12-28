"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { currentToken } from "@/redux/features/auth/authSlice";
import {
    useGetMyReportsQuery,
    type TDiagnosticReport,
} from "@/redux/features/diagnostic/diagnosticApi";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "../shared/PageHeader";
import { DataTable, type DataColumn } from "../shared/DataTable";
import { StatusBadge } from "../shared/StatusBadge";
import { formatDate } from "../shared/format";

export function ReportsView() {
    const token = useAppSelector(currentToken);
    const { data, isLoading, isError } = useGetMyReportsQuery();
    const [downloadingId, setDownloadingId] = useState<string | null>(null);
    const [downloadError, setDownloadError] = useState<string | null>(null);

    const handleDownload = async (report: TDiagnosticReport) => {
        setDownloadError(null);
        setDownloadingId(report.id);
        try {
            const rawBaseUrl = (
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
            ).replace(/\/+$/, "");
            const apiBaseUrl = rawBaseUrl.endsWith("/api/v1")
                ? rawBaseUrl
                : `${rawBaseUrl}/api/v1`;

            const response = await fetch(
                `${apiBaseUrl}/diagnostics/reports/${encodeURIComponent(report.id)}/download`,
                {
                    credentials: "include",
                    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
                }
            );

            if (!response.ok) {
                throw new Error("Could not download this report file.");
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = `${report.reportCode}.pdf`;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            URL.revokeObjectURL(url);
        } catch (err) {
            setDownloadError(
                err instanceof Error ? err.message : "Download failed."
            );
        } finally {
            setDownloadingId(null);
        }
    };

    const columns: DataColumn<TDiagnosticReport>[] = [
        {
            key: "code",
            header: "Report ID",
            cell: (row) => (
                <span className="font-mono text-[12.5px] font-medium text-foreground">
                    {row.reportCode}
                </span>
            ),
        },
        {
            key: "remarks",
            header: "Summary",
            cell: (row) => (
                <div>
                    <p className="text-foreground">{row.remarks || "Report on file"}</p>
                    {(row.isCritical || row.isAbnormal) && (
                        <p className="mt-0.5 text-[11.5px] font-medium text-destructive">
                            {row.isCritical ? "Critical result flagged" : "Abnormal flag noted"}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge status={row.status} />,
        },
        {
            key: "date",
            header: "Published",
            cell: (row) => (
                <span className="tabular-nums text-muted-foreground">
                    {formatDate(row.publishedAt ?? row.approvedAt ?? row.createdAt)}
                </span>
            ),
        },
        {
            key: "action",
            header: "Download",
            className: "text-right",
            cell: (row) =>
                row.fileUrl ? (
                    <button
                        type="button"
                        disabled={downloadingId === row.id}
                        onClick={() => void handleDownload(row)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[12.5px] font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Download className="size-3.5" aria-hidden="true" />
                        <span>{downloadingId === row.id ? "Downloading..." : "PDF"}</span>
                    </button>
                ) : (
                    <span className="text-[12px] text-muted-foreground">No file</span>
                ),
        },
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Diagnostics"
                title="My lab reports"
                description="Review and securely download verified diagnostic reports from every branch."
            />

            {isError && <FormAlert variant="error">Could not load your reports.</FormAlert>}
            {downloadError && <FormAlert variant="error">{downloadError}</FormAlert>}

            <DataTable
                columns={columns}
                data={data?.data ?? []}
                rowKey={(row) => row.id}
                loading={isLoading}
                emptyMessage="No diagnostic reports are available yet."
            />
        </div>
    );
}
