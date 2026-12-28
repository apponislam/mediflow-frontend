"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import { useGetDoctorsQuery } from "@/redux/features/doctor/doctorApi";
import {
    useGetLiveQueueQuery,
    type TQueueEntry,
} from "@/redux/features/queue/queueApi";
import { FormAlert } from "@/components/auth/FormAlert";
import { DataTable, type DataColumn } from "@/components/dashboard/shared/DataTable";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { getTodayIso } from "@/components/dashboard/shared/format";

export function PublicQueueView() {
    const { data: branchesData } = useGetBranchesQuery();
    const { data: doctorsData } = useGetDoctorsQuery();
    const branches = branchesData?.data ?? [];
    const doctors = doctorsData?.data ?? [];

    const [selectedBranchId, setSelectedBranchId] = useState("");
    const [selectedDoctorId, setSelectedDoctorId] = useState("");
    const [date, setDate] = useState(getTodayIso());

    const activeBranchId = selectedBranchId || branches[0]?.id || "";
    const activeDoctorId = selectedDoctorId || doctors[0]?.id || "";

    const { data, isLoading, isFetching, isError, refetch } = useGetLiveQueueQuery(
        { branchId: activeBranchId, doctorId: activeDoctorId, date },
        {
            skip: !activeBranchId || !activeDoctorId,
            pollingInterval: 15000,
        }
    );

    const entries: TQueueEntry[] = Array.isArray(data?.data?.entries)
        ? (data.data.entries as TQueueEntry[])
        : Array.isArray(data?.data)
          ? (data.data as TQueueEntry[])
          : [];

    const currentEntry =
        entries.find((e) => e.status === "IN_PROGRESS" || e.status === "CALLED") ?? null;
    const waitingCount = entries.filter((e) => e.status === "WAITING").length;

    const columns: DataColumn<TQueueEntry>[] = [
        {
            key: "serial",
            header: "Serial",
            cell: (row) => (
                <span className="font-mono text-base font-semibold tabular-nums text-foreground">
                    #{row.serialNumber}
                </span>
            ),
        },
        {
            key: "priority",
            header: "Priority",
            cell: (row) => <StatusBadge status={row.priority} />,
        },
        {
            key: "wait",
            header: "Estimated wait",
            cell: (row) => (
                <span className="tabular-nums text-muted-foreground">
                    {row.estimatedWaitMinutes != null ? `~${row.estimatedWaitMinutes} min` : "—"}
                </span>
            ),
        },
        {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge status={row.status} />,
        },
    ];

    return (
        <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
            <header className="flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl">
                    <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                        Live queue board
                    </p>
                    <h1 className="mt-3 text-3xl leading-[1.08] font-medium tracking-[-0.035em] text-foreground sm:text-5xl">
                        Check serial progress before you arrive.
                    </h1>
                    <p className="mt-4 text-[15.5px] leading-relaxed text-muted-foreground">
                        Updates automatically every 15 seconds. Patient names are hidden on the
                        public board to protect privacy.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void refetch()}
                    disabled={isFetching || !activeBranchId || !activeDoctorId}
                    className="inline-flex h-10 w-fit cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-4 text-[13.5px] font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RefreshCw
                        className={`size-4 ${isFetching ? "animate-spin" : ""}`}
                        aria-hidden="true"
                    />
                    <span>Refresh</span>
                </button>
            </header>

            <div className="mt-8 flex flex-wrap items-center gap-3">
                <select
                    value={activeBranchId}
                    onChange={(e) => setSelectedBranchId(e.target.value)}
                    aria-label="Select branch"
                    className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                >
                    {branches.length === 0 && <option value="">No branches</option>}
                    {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                            {branch.name}
                        </option>
                    ))}
                </select>

                <select
                    value={activeDoctorId}
                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                    aria-label="Select doctor"
                    className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                >
                    {doctors.length === 0 && <option value="">No doctors</option>}
                    {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                            {doctor.user?.name ?? doctor.specialization} ({doctor.specialization})
                        </option>
                    ))}
                </select>

                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    aria-label="Queue date"
                    className="h-10 rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                />
            </div>

            {isError && (
                <FormAlert variant="error" className="mt-6">
                    Could not load live queue data right now. Make sure the backend server is running.
                </FormAlert>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-2xl border border-border bg-card p-6">
                    <p className="text-[12.5px] text-muted-foreground">Now serving</p>
                    <p className="mt-2 font-mono text-4xl font-medium tabular-nums text-primary">
                        {currentEntry ? `#${currentEntry.serialNumber}` : "—"}
                    </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-6">
                    <p className="text-[12.5px] text-muted-foreground">Waiting in queue</p>
                    <p className="mt-2 text-4xl font-medium tabular-nums text-foreground">
                        {waitingCount}
                    </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-6 sm:col-span-2 lg:col-span-1">
                    <p className="text-[12.5px] text-muted-foreground">Total serials today</p>
                    <p className="mt-2 text-4xl font-medium tabular-nums text-foreground">
                        {entries.length}
                    </p>
                </div>
            </div>

            <div className="mt-8">
                <DataTable
                    columns={columns}
                    data={entries}
                    rowKey={(row) => row.id}
                    loading={isLoading}
                    emptyMessage="No active queue entries for the selected branch, doctor, and date."
                />
            </div>
        </div>
    );
}
