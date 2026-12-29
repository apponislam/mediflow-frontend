"use client";

import { useState } from "react";
import { useGetDiagnosticTestsQuery } from "@/redux/features/diagnostic/diagnosticApi";
import { FormAlert } from "@/components/auth/FormAlert";
import { FilterBar } from "@/components/dashboard/shared/FilterBar";
import { DataTable, type DataColumn } from "@/components/dashboard/shared/DataTable";
import { Pagination } from "@/components/dashboard/shared/Pagination";
import { paginateArray } from "@/components/dashboard/shared/paginate";
import { formatCurrency } from "@/components/dashboard/shared/format";
import type { TDiagnosticTest } from "@/redux/features/diagnostic/diagnosticApi";

export function PublicDiagnosticsView() {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [page, setPage] = useState(1);

    const { data, isLoading, isError } = useGetDiagnosticTestsQuery({
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category.trim() ? { category: category.trim() } : {}),
    });

    const columns: DataColumn<TDiagnosticTest>[] = [
        {
            key: "code",
            header: "Code",
            cell: (row) => (
                <span className="font-mono text-[12.5px] font-medium text-foreground">
                    {row.code}
                </span>
            ),
        },
        {
            key: "name",
            header: "Diagnostic test",
            cell: (row) => (
                <div>
                    <p className="font-medium text-foreground">{row.name}</p>
                    <p className="text-[12px] text-muted-foreground">
                        {row.description || row.category || "Laboratory investigation"}
                    </p>
                </div>
            ),
        },
        {
            key: "sample",
            header: "Sample",
            cell: (row) => (
                <span className="text-muted-foreground">{row.sampleType || "—"}</span>
            ),
        },
        {
            key: "turnaround",
            header: "Turnaround",
            cell: (row) => (
                <span className="tabular-nums text-muted-foreground">
                    {row.turnaroundHours} hours
                </span>
            ),
        },
        {
            key: "price",
            header: "Price",
            className: "text-right",
            cell: (row) => (
                <span className="font-medium tabular-nums text-foreground">
                    {formatCurrency(row.price)}
                </span>
            ),
        },
    ];

    return (
        <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
            <header className="max-w-2xl border-b border-border pb-8">
                <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    Diagnostics
                </p>
                <h1 className="mt-3 text-3xl leading-[1.08] font-medium tracking-[-0.035em] text-foreground sm:text-5xl">
                    Lab tests &amp; transparent pricing.
                </h1>
                <p className="mt-4 text-[15.5px] leading-relaxed text-muted-foreground">
                    Every sample is tracked from collection through authorized review so you
                    receive timely, accurate reports online.
                </p>
            </header>

            <div className="mt-8">
                <FilterBar
                    search={search}
                    onSearchChange={(val) => {
                        setSearch(val);
                        setPage(1);
                    }}
                    searchPlaceholder="Search by test name or code..."
                >
                    <input
                        type="text"
                        value={category}
                        onChange={(e) => {
                            setCategory(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Category (e.g. Hematology)"
                        aria-label="Filter by category"
                        className="h-10 rounded-lg border border-input bg-card px-3 text-[13.5px] text-foreground placeholder:text-muted-foreground/70"
                    />
                </FilterBar>
            </div>

            {isError && (
                <FormAlert variant="error" className="mt-6">
                    Could not load the diagnostic catalog right now. Make sure the backend server is running.
                </FormAlert>
            )}

            <div className="mt-8 space-y-4">
                {(() => {
                    const paged = paginateArray(data?.data ?? [], page, 20);
                    return (
                        <>
                            <DataTable
                                columns={columns}
                                data={paged.items}
                                rowKey={(row) => row.id}
                                loading={isLoading}
                                emptyMessage="No diagnostic tests match your search."
                            />
                            <Pagination meta={paged.meta} page={paged.page} onPageChange={setPage} />
                        </>
                    );
                })()}
            </div>
        </div>
    );
}
