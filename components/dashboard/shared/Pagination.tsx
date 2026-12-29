"use client";

import { useId, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { TMeta } from "@/redux/api/types";

type PageToken = number | "ellipsis-left" | "ellipsis-right";

const MAX_SIMPLE_PAGES = 7;

/**
 * Computes a constant-size (max 7 tokens) pagination range using ellipses.
 * Runs in O(1) time and memory even for millions of rows / pages.
 */
function buildPaginationRange(currentPage: number, totalPages: number): PageToken[] {
    if (totalPages <= MAX_SIMPLE_PAGES) {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    if (currentPage <= 4) {
        return [1, 2, 3, 4, 5, "ellipsis-right", totalPages];
    }

    if (currentPage >= totalPages - 3) {
        return [
            1,
            "ellipsis-left",
            totalPages - 4,
            totalPages - 3,
            totalPages - 2,
            totalPages - 1,
            totalPages,
        ];
    }

    return [
        1,
        "ellipsis-left",
        currentPage - 1,
        currentPage,
        currentPage + 1,
        "ellipsis-right",
        totalPages,
    ];
}

function formatNumber(value: number): string {
    return value.toLocaleString("en-US");
}

type PaginationProps = {
    meta?: TMeta;
    page: number;
    onPageChange: (nextPage: number) => void;
    className?: string;
};

export function Pagination({ meta, page, onPageChange, className = "" }: PaginationProps) {
    const [jumpValue, setJumpValue] = useState("");
    const jumpInputId = useId();

    if (!meta || meta.total <= 0) return null;

    const safeLimit = Math.max(1, meta.limit);
    const totalPages = Math.max(1, meta.totalPages ?? Math.ceil(meta.total / safeLimit));

    // Hide pagination entirely when everything fits on a single page
    if (totalPages <= 1) return null;

    const currentPage = Math.min(Math.max(1, page), totalPages);
    const canPrev = meta.hasPrev ?? currentPage > 1;
    const canNext = meta.hasNext ?? currentPage < totalPages;

    const rangeStart = (currentPage - 1) * safeLimit + 1;
    const rangeEnd = Math.min(currentPage * safeLimit, meta.total);

    const tokens = buildPaginationRange(currentPage, totalPages);
    const showJump = totalPages > MAX_SIMPLE_PAGES;

    const goToPage = (target: number) => {
        const clamped = Math.min(Math.max(1, Math.trunc(target)), totalPages);
        if (clamped !== currentPage) {
            onPageChange(clamped);
        }
    };

    const handleJumpSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const parsed = Number.parseInt(jumpValue.trim(), 10);
        if (Number.isFinite(parsed) && parsed >= 1) {
            goToPage(parsed);
        }
        setJumpValue("");
    };

    return (
        <nav
            aria-label="Pagination"
            className={`flex flex-col gap-3 pt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between ${className}`}
        >
            {/* Result range summary */}
            <p className="text-[13px] text-muted-foreground tabular-nums">
                Showing{" "}
                <span className="font-medium text-foreground">
                    {formatNumber(rangeStart)}–{formatNumber(rangeEnd)}
                </span>{" "}
                of <span className="font-medium text-foreground">{formatNumber(meta.total)}</span>
            </p>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        disabled={!canPrev}
                        onClick={() => goToPage(currentPage - 1)}
                        aria-label="Previous page"
                        className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-45 sm:px-3"
                    >
                        <ChevronLeft className="size-4" aria-hidden="true" />
                        <span className="hidden sm:inline">Previous</span>
                    </button>

                    {/* Compact mobile page indicator */}
                    <span className="px-2.5 text-[13px] text-muted-foreground tabular-nums sm:hidden">
                        Page <span className="font-medium text-foreground">{formatNumber(currentPage)}</span> of{" "}
                        <span className="font-medium text-foreground">{formatNumber(totalPages)}</span>
                    </span>

                    {/* Desktop sliding-window page buttons */}
                    <div className="hidden items-center gap-1 sm:flex">
                        {tokens.map((token) => {
                            if (typeof token !== "number") {
                                return (
                                    <span
                                        key={token}
                                        aria-hidden="true"
                                        className="flex h-9 min-w-8 select-none items-center justify-center px-1 text-[13px] text-muted-foreground"
                                    >
                                        …
                                    </span>
                                );
                            }

                            const isActive = token === currentPage;

                            return (
                                <button
                                    key={token}
                                    type="button"
                                    aria-label={`Go to page ${formatNumber(token)}`}
                                    aria-current={isActive ? "page" : undefined}
                                    onClick={() => goToPage(token)}
                                    className={`inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg px-2.5 text-[13px] font-medium tabular-nums transition-colors ${
                                        isActive
                                            ? "bg-primary text-primary-foreground shadow-xs"
                                            : "border border-transparent text-foreground hover:border-border hover:bg-muted"
                                    }`}
                                >
                                    {formatNumber(token)}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        disabled={!canNext}
                        onClick={() => goToPage(currentPage + 1)}
                        aria-label="Next page"
                        className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-45 sm:px-3"
                    >
                        <span className="hidden sm:inline">Next</span>
                        <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                </div>

                {/* Direct page jump for large datasets (> 7 pages) */}
                {showJump && (
                    <form
                        onSubmit={handleJumpSubmit}
                        className="flex items-center gap-1.5 border-l border-border pl-3"
                    >
                        <label
                            htmlFor={jumpInputId}
                            className="text-[12.5px] whitespace-nowrap text-muted-foreground"
                        >
                            Go to
                        </label>
                        <input
                            id={jumpInputId}
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={totalPages}
                            value={jumpValue}
                            onChange={(e) => setJumpValue(e.target.value)}
                            placeholder={String(currentPage)}
                            aria-label={`Jump to page between 1 and ${formatNumber(totalPages)}`}
                            className="h-9 w-20 rounded-lg border border-input bg-card px-2.5 text-center text-[13px] text-foreground tabular-nums placeholder:text-muted-foreground/60 transition-colors hover:border-foreground/30 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/15"
                        />
                        <button
                            type="submit"
                            className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-card px-2.5 text-[12.5px] font-medium text-foreground transition-colors hover:bg-muted"
                        >
                            Go
                        </button>
                    </form>
                )}
            </div>
        </nav>
    );
}
