"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import { useGetDoctorsQuery } from "@/redux/features/doctor/doctorApi";
import { FormAlert } from "@/components/auth/FormAlert";
import { Skeleton } from "@/components/ui/skeleton";
import { FilterBar } from "@/components/dashboard/shared/FilterBar";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { Pagination } from "@/components/dashboard/shared/Pagination";
import { paginateArray } from "@/components/dashboard/shared/paginate";
import { formatCurrency } from "@/components/dashboard/shared/format";

export function PublicDoctorsView() {
    const [search, setSearch] = useState("");
    const [branchId, setBranchId] = useState("");
    const [page, setPage] = useState(1);

    const { data: branchesData } = useGetBranchesQuery();
    const { data, isLoading, isError } = useGetDoctorsQuery({
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(branchId ? { branchId } : {}),
    });

    const branches = branchesData?.data ?? [];
    const doctors = data?.data ?? [];
    const paged = paginateArray(doctors, page, 12);

    return (
        <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
            <header className="max-w-2xl border-b border-border pb-8">
                <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    Specialists
                </p>
                <h1 className="mt-3 text-3xl leading-[1.08] font-medium tracking-[-0.035em] text-foreground sm:text-5xl">
                    Find a doctor across our branches.
                </h1>
                <p className="mt-4 text-[15.5px] leading-relaxed text-muted-foreground">
                    Browse live specialist availability, consultation fees, and reserve a
                    conflict-free time slot before you travel.
                </p>
            </header>

            <div className="mt-8">
                <FilterBar
                    search={search}
                    onSearchChange={(val) => {
                        setSearch(val);
                        setPage(1);
                    }}
                    searchPlaceholder="Search by doctor name or specialization..."
                >
                    <select
                        value={branchId}
                        onChange={(e) => {
                            setBranchId(e.target.value);
                            setPage(1);
                        }}
                        aria-label="Filter by branch"
                        className="h-10 cursor-pointer rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground"
                    >
                        <option value="">All branches</option>
                        {branches.map((branch) => (
                            <option key={branch.id} value={branch.id}>
                                {branch.name}
                            </option>
                        ))}
                    </select>
                </FilterBar>
            </div>

            {isError && (
                <FormAlert variant="error" className="mt-6">
                    Could not load the doctor directory right now. Make sure the backend server is running.
                </FormAlert>
            )}

            <div className="mt-8">
                {isLoading ? (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <Skeleton key={index} className="h-52 rounded-2xl" />
                        ))}
                    </div>
                ) : doctors.length === 0 ? (
                    <EmptyState
                        title="No doctors found"
                        description="Try clearing your search or switching branches to see available specialists."
                    />
                ) : (
                    <>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {paged.items.map((doctor) => (
                                <article
                                    key={doctor.id}
                                    className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
                                >
                                    <div>
                                        <p className="text-[12px] font-medium tracking-[0.04em] text-primary uppercase">
                                            {doctor.specialization}
                                        </p>
                                        <h2 className="mt-1.5 text-xl font-medium tracking-[-0.02em] text-foreground">
                                            {doctor.user?.name ?? "MediFlow Specialist"}
                                        </h2>
                                        <p className="mt-1 text-[13.5px] text-muted-foreground">
                                            {doctor.qualification || "Consultant Physician"}
                                        </p>
                                    </div>

                                    <div className="mt-6 space-y-4 border-t border-border pt-4">
                                        <div className="flex items-center justify-between text-[13.5px]">
                                            <span className="text-muted-foreground">Consultation fee</span>
                                            <span className="font-medium tabular-nums text-foreground">
                                                {formatCurrency(doctor.consultationFee)}
                                            </span>
                                        </div>

                                        <Link
                                            href={`/appointments/book?doctorId=${encodeURIComponent(doctor.id)}`}
                                            className="group inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                                        >
                                            <span>Book appointment</span>
                                            <ArrowRight
                                                className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                        <Pagination meta={paged.meta} page={paged.page} onPageChange={setPage} className="mt-6" />
                    </>
                )}
            </div>
        </div>
    );
}
