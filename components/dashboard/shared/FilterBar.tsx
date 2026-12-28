import type { ReactNode } from "react";
import { Search } from "lucide-react";

type FilterBarProps = {
    search?: string;
    onSearchChange?: (value: string) => void;
    searchPlaceholder?: string;
    children?: ReactNode;
};

export function FilterBar({
    search,
    onSearchChange,
    searchPlaceholder = "Search...",
    children,
}: FilterBarProps) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {onSearchChange !== undefined && (
                <div className="relative flex-1 sm:max-w-xs">
                    <Search
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <input
                        type="search"
                        value={search ?? ""}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder={searchPlaceholder}
                        className="h-10 w-full rounded-lg border border-input bg-card pr-3 pl-9 text-[13.5px] text-foreground placeholder:text-muted-foreground/70 transition-colors hover:border-foreground/30 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/15"
                    />
                </div>
            )}
            {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
        </div>
    );
}
