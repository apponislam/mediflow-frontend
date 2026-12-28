"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import { useGetDoctorsQuery } from "@/redux/features/doctor/doctorApi";
import {
    useGetLiveQueueQuery,
    useGetMyQueueStatusQuery,
    useUpdateQueueEntryStatusMutation,
    type QueueStatus,
    type TQueueEntry,
} from "@/redux/features/queue/queueApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { FormAlert } from "@/components/auth/FormAlert";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "../shared/PageHeader";
import { DataTable, type DataColumn } from "../shared/DataTable";
import { StatusBadge } from "../shared/StatusBadge";
import { getTodayIso } from "../shared/format";

export function QueueView() {
    const user = useAppSelector(currentUser);
    const isPatient = user?.role === "PATIENT";
    const canManage =
        user?.role === "SUPER_ADMIN" ||
        user?.role === "ADMIN" ||
        user?.role === "DOCTOR" ||
        user?.role === "RECEPTIONIST";

    const { data: branchesData } = useGetBranchesQuery();
    const { data: doctorsData } = useGetDoctorsQuery();
    const branches = branchesData?.data ?? [];
    const doctors = doctorsData?.data ?? [];

    const [selectedBranchId, setSelectedBranchId] = useState("");
    const [selectedDoctorId, setSelectedDoctorId] = useState("");
    const [date, setDate] = useState(getTodayIso());
    const [feedback, setFeedback] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    const activeBranchId = selectedBranchId || branches[0]?.id || "";
    const activeDoctorId = selectedDoctorId || doctors[0]?.id || "";

    const { data: myQueueData, isLoading: myQueueLoading } = useGetMyQueueStatusQuery(undefined, {
        skip: !isPatient,
        pollingInterval: 15000,
    });

    const {
        data: liveData,
        isLoading: liveLoading,
        isFetching: liveFetching,
        refetch,
    } = useGetLiveQueueQuery(
        { branchId: activeBranchId, doctorId: activeDoctorId, date },
        {
            skip: !activeBranchId || !activeDoctorId,
            pollingInterval: 15000,
        }
    );

    const [updateStatus] = useUpdateQueueEntryStatusMutation();

    const entries: TQueueEntry[] = Array.isArray(liveData?.data?.entries)
        ? (liveData.data.entries as TQueueEntry[])
        : Array.isArray(liveData?.data)
          ? (liveData.data as TQueueEntry[])
          : [];

    const handleQueueAction = async (entryId: string, status: QueueStatus) => {
        setFeedback(null);
        setActionError(null);
        try {
            await updateStatus({ id: entryId, status }).unwrap();
            setFeedback(`Queue entry updated to ${status.replaceAll("_", " ")}.`);
        } catch (err) {
            setActionError(parseApiError(err, "Unable to update queue status.").message);
        }
    };

    const myQueue = myQueueData?.data as Record<string, unknown> | null | undefined;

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
            key: "patient",
            header: "Patient / ref",
            cell: (row) => (
                <div>
                    <p className="font-medium text-foreground">
                        {row.patientName || row.appointmentCode || "Hidden for privacy"}
                    </p>
                    {row.appointmentCode && (
                        <p className="font-mono text-[11.5px] text-muted-foreground">
                            {row.appointmentCode}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: "priority",
            header: "Priority",
            cell: (row) => <StatusBadge status={row.priority} />,
        },
        {
            key: "wait",
            header: "Est. wait",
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
        ...(canManage
            ? [
                  {
                      key: "actions",
                      header: "Controls",
                      className: "text-right",
                      cell: (row: TQueueEntry) => (
                          <div className="flex flex-wrap justify-end gap-1.5">
                              {row.status === "WAITING" && (
                                  <button
                                      type="button"
                                      onClick={() => void handleQueueAction(row.id, "CALLED")}
                                      className="cursor-pointer rounded-lg border border-primary/30 bg-accent px-2.5 py-1 text-[12px] font-medium text-primary"
                                  >
                                      Call
                                  </button>
                              )}
                              {(row.status === "WAITING" || row.status === "CALLED") && (
                                  <button
                                      type="button"
                                      onClick={() => void handleQueueAction(row.id, "IN_PROGRESS")}
                                      className="cursor-pointer rounded-lg border border-border px-2.5 py-1 text-[12px] font-medium text-foreground hover:bg-muted"
                                  >
                                      Start
                                  </button>
                              )}
                              {(row.status === "CALLED" || row.status === "IN_PROGRESS") && (
                                  <button
                                      type="button"
                                      onClick={() => void handleQueueAction(row.id, "COMPLETED")}
                                      className="cursor-pointer rounded-lg border border-success/30 bg-success-soft px-2.5 py-1 text-[12px] font-medium text-success"
                                  >
                                      Complete
                                  </button>
                              )}
                              {row.status === "WAITING" && (
                                  <button
                                      type="button"
                                      onClick={() => void handleQueueAction(row.id, "SKIPPED")}
                                      className="cursor-pointer rounded-lg border border-warning/30 bg-warning-soft px-2.5 py-1 text-[12px] font-medium text-warning"
                                  >
                                      Skip
                                  </button>
                              )}
                          </div>
                      ),
                  },
              ]
            : []),
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Clinical"
                title="Live queue"
                description="Auto-refreshes every 15 seconds so patients and staff stay aligned without manual reloads."
                action={
                    <button
                        type="button"
                        onClick={() => void refetch()}
                        disabled={liveFetching || !activeBranchId || !activeDoctorId}
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-4 text-[13.5px] font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <RefreshCw
                            className={`size-4 ${liveFetching ? "animate-spin" : ""}`}
                            aria-hidden="true"
                        />
                        <span>Refresh</span>
                    </button>
                }
            />

            {isPatient && (
                <section className="rounded-2xl border border-border bg-card p-6">
                    <p className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                        Your queue status
                    </p>
                    {myQueueLoading ? (
                        <Skeleton className="mt-3 h-10 w-48 rounded-lg" />
                    ) : myQueue ? (
                        <div className="mt-3 flex flex-wrap items-center gap-8">
                            <div>
                                <p className="text-[12.5px] text-muted-foreground">Serial</p>
                                <p className="font-mono text-3xl font-semibold tabular-nums text-primary">
                                    #{String(myQueue.serialNumber ?? "—")}
                                </p>
                            </div>
                            <div>
                                <p className="text-[12.5px] text-muted-foreground">Patients ahead</p>
                                <p className="text-3xl font-medium tabular-nums text-foreground">
                                    {String(myQueue.patientsAhead ?? 0)}
                                </p>
                            </div>
                            <div>
                                <p className="text-[12.5px] text-muted-foreground">Estimated wait</p>
                                <p className="text-3xl font-medium tabular-nums text-foreground">
                                    {myQueue.estimatedWaitMinutes != null
                                        ? `~${String(myQueue.estimatedWaitMinutes)}m`
                                        : "—"}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <p className="mt-2 text-[14px] text-muted-foreground">
                            You are not currently checked in to an active queue.
                        </p>
                    )}
                </section>
            )}

            {feedback && <FormAlert variant="success">{feedback}</FormAlert>}
            {actionError && <FormAlert variant="error">{actionError}</FormAlert>}

            <div className="flex flex-wrap items-center gap-3">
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

            <DataTable
                columns={columns}
                data={entries}
                rowKey={(row) => row.id}
                loading={liveLoading}
                emptyMessage="No queue entries found for the selected doctor and date."
            />
        </div>
    );
}
