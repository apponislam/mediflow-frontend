import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export type DataColumn<T> = {
    key: string;
    header: string;
    className?: string;
    cell: (row: T) => ReactNode;
};

type DataTableProps<T> = {
    columns: DataColumn<T>[];
    data: T[];
    rowKey: (row: T) => string;
    loading?: boolean;
    skeletonRows?: number;
    emptyMessage?: string;
};

export function DataTable<T>({
    columns,
    data,
    rowKey,
    loading = false,
    skeletonRows = 5,
    emptyMessage = "No records found.",
}: DataTableProps<T>) {
    return (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                    <thead>
                        <tr className="border-b border-border bg-muted/45">
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    scope="col"
                                    className={`px-4 py-3 text-[11.5px] font-medium tracking-[0.06em] whitespace-nowrap text-muted-foreground uppercase ${col.className ?? ""}`}
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {loading ? (
                            Array.from({ length: skeletonRows }).map((_, rowIndex) => (
                                <tr key={rowIndex}>
                                    {columns.map((col) => (
                                        <td key={col.key} className="px-4 py-3.5">
                                            <Skeleton className="h-4 w-3/4 rounded-full" />
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-4 py-12 text-center text-[13.5px] text-muted-foreground"
                                >
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            data.map((row) => (
                                <tr
                                    key={rowKey(row)}
                                    className="transition-colors hover:bg-muted/30"
                                >
                                    {columns.map((col) => (
                                        <td
                                            key={col.key}
                                            className={`px-4 py-3.5 text-[13.5px] text-foreground ${col.className ?? ""}`}
                                        >
                                            {col.cell(row)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
