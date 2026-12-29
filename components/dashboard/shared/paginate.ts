import type { TMeta } from "@/redux/api/types";

export function paginateArray<T>(
    items: T[],
    page: number,
    limit: number
): { items: T[]; meta: TMeta; page: number } {
    const safeLimit = Math.max(1, limit);
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    const currentPage = Math.min(Math.max(1, page), totalPages);
    const start = (currentPage - 1) * safeLimit;

    return {
        items: items.slice(start, start + safeLimit),
        page: currentPage,
        meta: {
            page: currentPage,
            limit: safeLimit,
            total,
            totalPages,
            hasNext: currentPage < totalPages,
            hasPrev: currentPage > 1,
        },
    };
}
