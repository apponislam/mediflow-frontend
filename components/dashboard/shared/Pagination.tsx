import { ChevronLeft, ChevronRight } from "lucide-react";
import type { TMeta } from "@/redux/api/types";

type PaginationProps = {
    meta?: TMeta;
    page: number;
    onPageChange: (nextPage: number) => void;
};

export function Pagination({ meta, page, onPageChange }: PaginationProps) {
    if (!meta) return null;
    const totalPages = meta.totalPages ?? Math.max(1, Math.ceil(meta.total / meta.limit));
    if (totalPages <= 1 && meta.total <= meta.limit) return null;

    const canPrev = meta.hasPrev ?? page > 1;
    const canNext = meta.hasNext ?? page < totalPages;

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-[13px] text-muted-foreground">
            <p className="tabular-nums">
                Page <span className="font-medium text-foreground">{page}</span> of{" "}
                <span className="font-medium text-foreground">{totalPages}</span> ·{" "}
                <span className="font-medium text-foreground">{meta.total}</span> total
            </p>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={!canPrev}
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                    className="inline-flex h-8.5 cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-3 font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <ChevronLeft className="size-3.5" aria-hidden="true" />
                    <span>Previous</span>
                </button>
                <button
                    type="button"
                    disabled={!canNext}
                    onClick={() => onPageChange(page + 1)}
                    className="inline-flex h-8.5 cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-3 font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <span>Next</span>
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
