"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useGetBranchesQuery } from "@/redux/features/branch/branchApi";
import { FormAlert } from "@/components/auth/FormAlert";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { Pagination } from "@/components/dashboard/shared/Pagination";
import { paginateArray } from "@/components/dashboard/shared/paginate";

export function PublicBranchesView() {
    const [page, setPage] = useState(1);
    const { data, isLoading, isError } = useGetBranchesQuery();
    const branches = data?.data ?? [];
    const paged = paginateArray(branches, page, 10);

    return (
        <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
            <header className="max-w-2xl border-b border-border pb-8">
                <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    Locations
                </p>
                <h1 className="mt-3 text-3xl leading-[1.08] font-medium tracking-[-0.035em] text-foreground sm:text-5xl">
                    Connected care across every branch.
                </h1>
                <p className="mt-4 text-[15.5px] leading-relaxed text-muted-foreground">
                    Your single MediFlow patient ID keeps consultation records and lab reports
                    accessible no matter which branch you visit.
                </p>
            </header>

            {isError && (
                <FormAlert variant="error" className="mt-6">
                    Could not load branches right now. Make sure the backend server is running.
                </FormAlert>
            )}

            <div className="mt-10">
                {isLoading ? (
                    <div className="grid gap-5 sm:grid-cols-2">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <Skeleton key={index} className="h-44 rounded-2xl" />
                        ))}
                    </div>
                ) : branches.length === 0 ? (
                    <EmptyState
                        title="No active branches found"
                        description="Branches will appear here once added by an administrator."
                    />
                ) : (
                    <>
                        <div className="grid gap-5 sm:grid-cols-2">
                            {paged.items.map((branch) => (
                                <article
                                    key={branch.id}
                                    className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 sm:p-7"
                                >
                                    <div>
                                        <p className="font-mono text-[12px] font-medium tracking-[0.06em] text-primary uppercase">
                                            {branch.code}
                                        </p>
                                        <h2 className="mt-1.5 text-2xl font-medium tracking-[-0.025em] text-foreground">
                                            {branch.name}
                                        </h2>
                                        <p className="mt-2 text-[14.5px] text-muted-foreground">
                                            {branch.address}
                                        </p>
                                        {(branch.phone || branch.email) && (
                                            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-muted-foreground">
                                                {branch.phone && (
                                                    <a
                                                        href={`tel:${branch.phone}`}
                                                        className="tabular-nums text-foreground hover:text-primary"
                                                    >
                                                        {branch.phone}
                                                    </a>
                                                )}
                                                {branch.email && (
                                                    <a
                                                        href={`mailto:${branch.email}`}
                                                        className="hover:text-primary"
                                                    >
                                                        {branch.email}
                                                    </a>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-6 border-t border-border pt-4">
                                        <Link
                                            href={`/appointments/book?branchId=${encodeURIComponent(branch.id)}`}
                                            className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-primary hover:text-brand-hover"
                                        >
                                            <span>Book at this branch</span>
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
