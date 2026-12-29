"use client";

import { useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
import { Pagination } from "../shared/Pagination";
import { paginateArray } from "../shared/paginate";
import { StatusBadge } from "../shared/StatusBadge";
import { getTodayIso } from "../shared/format";

const QUEUE_PAGE_LIMIT = 20;

export function QueueView() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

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

    const branchParam = searchParams.get("branchId") ?? "";
    const doctorParam = searchParams.get("doctorId") ?? "";
    const dateParam = searchParams.get("date");
    const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;

    const date = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : getTodayIso();
    const activeBranchId = branchParam || branches[0]?.id || "";
    const activeDoctorId = doctorParam || doctors[0]?.id || "";

    const [feedback, setFeedback] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    const updateQuery = useCallback(
        (updates: Record<string, string | null>) => {
            const next = new URLSearchParams(searchParams.toString());
            for (const [key, value] of Object.entries(updates)) {
                if (!value) {
                    next.delete(key);
                } else {
                    next.set(key, value);
                }
            }
            const queryString = next.toString();
            router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
                scroll: false,
            });
        },
        [pathname, router, searchParams]
    );

    const { data: myQueueData, isLoading: myQueueLoading } = useGetMyQueueStatusQuery(undefined, {
        skip: !isPatient,
        pollingInterval: 15000,
    });

    const {
        data: liveData,
        isLoading: liveLoading,
        isFetching: liveFetching,
        isError: liveError,
        refetch,
    } = useGetLiveQueueQuery(
        { branchId: activeBranchId, doctorId: activeDoctorId, date },
        {
            skip: !activeBranchId || !activeDoctorId,
            pollingInterval: 15000,
        }
    );

    const [updateStatus] = useUpdateQueueEntryStatusMutation();

    const queueBoard = liveData?.data;
    const entries: TQueueEntry[] = Array.isArray(queueBoard?.entries) ? queueBoard.entries : [];
    const currentServingSerial =
        queueBoard?.currentServingSerial ??
        entries.find((e) => e.status === "IN_PROGRESS" || e.status === "CALLED")?.serialNumber ??
        null;
    const waitingCount =
        queueBoard?.totalWaiting ?? entries.filter((e) => e.status === "WAITING").length;

    const paged = paginateArray(entries, page, QUEUE_PAGE_LIMIT);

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

    const myQueue = myQueueData?.data ?? null;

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
                                      className="cursor-pointer rounded-lg border border-primary/30 bg-accent px-2.5 py-1 text-[12px] font-medium text-primary hover:opacity-90"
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
                                      className="cursor-pointer rounded-lg border border-success/30 bg-success-soft px-2.5 py-1 text-[12px] font-medium text-success hover:opacity-90"
                                  >
                                      Complete
                                  </button>
                              )}
                              {row.status === "WAITING" && (
                                  <button
                                      type="button"
                                      onClick={() => void handleQueueAction(row.id, "SKIPPED")}
                                      className="cursor-pointer rounded-lg border border-warning/30 bg-warning-soft px-2.5 py-1 text-[12px] font-medium text-warning hover:opacity-90"
                                  >
                                      Skip
                                  </button>
                              )}
                              {row.status === "SKIPPED" && (
                                  <button
                                      type="button"
                                      onClick={() => void handleQueueAction(row.id, "WAITING")}
                                      className="cursor-pointer rounded-lg border border-border px-2.5 py-1 text-[12px] font-medium text-foreground hover:bg-muted"
                                  >
                                      Re-queue
                                  </button>
                              )}
                              {(row.status === "WAITING" || row.status === "CALLED") && (
                                  <button
                                      type="button"
                                      onClick={() => void handleQueueAction(row.id, "LEFT_QUEUE")}
                                      className="cursor-pointer rounded-lg border border-destructive/25 px-2.5 py-1 text-[12px] font-medium text-destructive hover:bg-destructive/5"
                                  >
                                      Left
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
                description="Auto-refreshes every 15 seconds. Patients appear here after Reception or Admin checks in their appointment."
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                            Your queue status today
                        </p>
                        {myQueue && <StatusBadge status={myQueue.status} />}
                    </div>
                    {myQueueLoading ? (
                        <Skeleton className="mt-3 h-10 w-48 rounded-lg" />
                    ) : myQueue ? (
                        <div className="mt-4 flex flex-wrap items-center gap-8">
                            <div>
                                <p className="text-[12.5px] text-muted-foreground">Your serial</p>
                                <p className="font-mono text-3xl font-semibold tabular-nums text-primary">
                                    #{myQueue.mySerial}
                                </p>
                            </div>
                            <div>
                                <p className="text-[12.5px] text-muted-foreground">Now serving</p>
                                <p className="font-mono text-3xl font-medium tabular-nums text-foreground">
                                    {myQueue.currentServingSerial != null
                                        ? `#${myQueue.currentServingSerial}`
                                        : "—"}
                                </p>
                            </div>
                            <div>
                                <p className="text-[12.5px] text-muted-foreground">Patients ahead</p>
                                <p className="text-3xl font-medium tabular-nums text-foreground">
                                    {myQueue.patientsAhead}
                                </p>
                            </div>
                            <div>
                                <p className="text-[12.5px] text-muted-foreground">Estimated wait</p>
                                <p className="text-3xl font-medium tabular-nums text-foreground">
                                    ~{myQueue.estimatedWaitMinutes}m
                                </p>
                            </div>
                        </div>
                    ) : (
                        <p className="mt-2 text-[14px] text-muted-foreground">
                            You are not checked in to a queue for today yet.
                        </p>
                    )}
                </section>
            )}

            {feedback && <FormAlert variant="success">{feedback}</FormAlert>}
            {(actionError || liveError) && (
                <FormAlert variant="error">
                    {actionError || "Could not load live queue data."}
                </FormAlert>
            )}

            <div className="flex flex-wrap items-center gap-3">
                <select
                    value={activeBranchId}
                    onChange={(e) =>
                        updateQuery({ branchId: e.target.value || null, page: null })
                    }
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
                    onChange={(e) =>
                        updateQuery({ doctorId: e.target.value || null, page: null })
                    }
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
                    onChange={(e) => updateQuery({ date: e.target.value || null, page: null })}
                    aria-label="Queue date"
                    className="h-10 rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-border bg-card p-5">
                    <p className="text-[12.5px] text-muted-foreground">Now serving</p>
                    <p className="mt-1.5 font-mono text-3xl font-medium tabular-nums text-primary">
                        {currentServingSerial != null ? `#${currentServingSerial}` : "—"}
                    </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-5">
                    <p className="text-[12.5px] text-muted-foreground">Waiting in queue</p>
                    <p className="mt-1.5 text-3xl font-medium tabular-nums text-foreground">
                        {waitingCount}
                    </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-5">
                    <p className="text-[12.5px] text-muted-foreground">Total serials</p>
                    <p className="mt-1.5 text-3xl font-medium tabular-nums text-foreground">
                        {entries.length}
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                <DataTable
                    columns={columns}
                    data={paged.items}
                    rowKey={(row) => row.id}
                    loading={liveLoading}
                    emptyMessage="No checked-in queue entries for this branch, doctor, and date. Booked appointments appear here after check-in."
                />
                <Pagination
                    meta={paged.meta}
                    page={paged.page}
                    onPageChange={(nextPage) =>
                        updateQuery({ page: nextPage > 1 ? String(nextPage) : null })
                    }
                />
            </div>
        </div>
    );
}
