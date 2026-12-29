"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import { useGetDoctorsQuery } from "@/redux/features/doctor/doctorApi";
import {
    useGetLiveQueueQuery,
    type QueueStatus,
    type TQueueEntry,
} from "@/redux/features/queue/queueApi";
import { FormAlert } from "@/components/auth/FormAlert";
import { FilterBar } from "@/components/dashboard/shared/FilterBar";
import { DataTable, type DataColumn } from "@/components/dashboard/shared/DataTable";
import { Pagination } from "@/components/dashboard/shared/Pagination";
import { paginateArray } from "@/components/dashboard/shared/paginate";
import { StatusBadge } from "@/components/dashboard/shared/StatusBadge";
import { getTodayIso } from "@/components/dashboard/shared/format";

const QUEUE_STATUS_OPTIONS: QueueStatus[] = [
    "WAITING",
    "CALLED",
    "IN_PROGRESS",
    "COMPLETED",
    "SKIPPED",
    "LEFT_QUEUE",
];

const QUEUE_PAGE_LIMIT = 20;

export function PublicQueueView() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const { data: branchesData } = useGetBranchesQuery();
    const { data: doctorsData } = useGetDoctorsQuery();
    const branches = branchesData?.data ?? [];
    const doctors = doctorsData?.data ?? [];

    const branchParam = searchParams.get("branchId") ?? "";
    const doctorParam = searchParams.get("doctorId") ?? "";
    const dateParam = searchParams.get("date");
    const statusParam = searchParams.get("status") ?? "";
    const searchQuery = searchParams.get("search") ?? "";
    const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;

    const date = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : getTodayIso();
    const activeBranchId = branchParam || branches[0]?.id || "";
    const activeDoctorId = doctorParam || doctors[0]?.id || "";
    const statusFilter = QUEUE_STATUS_OPTIONS.includes(statusParam as QueueStatus)
        ? (statusParam as QueueStatus)
        : "";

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

    const { data, isLoading, isFetching, isError, refetch } = useGetLiveQueueQuery(
        { branchId: activeBranchId, doctorId: activeDoctorId, date },
        {
            skip: !activeBranchId || !activeDoctorId,
            pollingInterval: 15000,
        }
    );

    const entries: TQueueEntry[] = Array.isArray(data?.data?.entries) ? data.data.entries : [];

    const currentServingSerial =
        data?.data?.currentServingSerial ??
        entries.find((e) => e.status === "IN_PROGRESS" || e.status === "CALLED")?.serialNumber ??
        null;
    const waitingCount =
        data?.data?.totalWaiting ?? entries.filter((e) => e.status === "WAITING").length;

    const normalizedSearch = searchQuery.trim().replace(/^#/, "").toLowerCase();
    const filteredEntries = entries.filter((entry) => {
        if (statusFilter && entry.status !== statusFilter) return false;
        if (normalizedSearch) {
            const serialMatch = String(entry.serialNumber).includes(normalizedSearch);
            const priorityMatch = entry.priority.toLowerCase().includes(normalizedSearch);
            if (!serialMatch && !priorityMatch) return false;
        }
        return true;
    });

    const paged = paginateArray(filteredEntries, page, QUEUE_PAGE_LIMIT);
    const hasTableFilters = Boolean(statusFilter || searchQuery.trim());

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

            <div className="mt-8 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                    <select
                        value={activeBranchId}
                        onChange={(e) =>
                            updateQuery({
                                branchId: e.target.value || null,
                                page: null,
                            })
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
                            updateQuery({
                                doctorId: e.target.value || null,
                                page: null,
                            })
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
                        onChange={(e) =>
                            updateQuery({
                                date: e.target.value || null,
                                page: null,
                            })
                        }
                        aria-label="Queue date"
                        className="h-10 rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                    />
                </div>

                <FilterBar
                    search={searchQuery}
                    onSearchChange={(val) =>
                        updateQuery({
                            search: val.trim() ? val : null,
                            page: null,
                        })
                    }
                    searchPlaceholder="Search by serial # or priority..."
                >
                    <select
                        value={statusFilter}
                        onChange={(e) =>
                            updateQuery({
                                status: e.target.value || null,
                                page: null,
                            })
                        }
                        aria-label="Filter by status"
                        className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                    >
                        <option value="">All statuses</option>
                        {QUEUE_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                                {status.replaceAll("_", " ")}
                            </option>
                        ))}
                    </select>

                    {hasTableFilters && (
                        <button
                            type="button"
                            onClick={() => updateQuery({ search: null, status: null, page: null })}
                            className="h-10 cursor-pointer rounded-lg px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                            Clear
                        </button>
                    )}
                </FilterBar>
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
                        {currentServingSerial != null ? `#${currentServingSerial}` : "—"}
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

            <div className="mt-8 space-y-4">
                <DataTable
                    columns={columns}
                    data={paged.items}
                    rowKey={(row) => row.id}
                    loading={isLoading}
                    emptyMessage={
                        hasTableFilters
                            ? "No queue entries match your current filters."
                            : "No checked-in queue entries for this branch, doctor, and date. Booked appointments appear here after check-in."
                    }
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
