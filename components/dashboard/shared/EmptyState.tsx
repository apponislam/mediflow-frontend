import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type EmptyStateProps = {
    icon?: LucideIcon;
    title: string;
    description: string;
    action?: ReactNode;
};

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            {Icon && (
                <span className="mb-3 flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                </span>
            )}
            <p className="text-[15px] font-medium text-foreground">{title}</p>
            <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-muted-foreground">
                {description}
            </p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
