import type { ReactNode } from "react";

type PageHeaderProps = {
    eyebrow?: string;
    title: string;
    description?: string;
    action?: ReactNode;
};

export function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
    return (
        <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
                {eyebrow && (
                    <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                        {eyebrow}
                    </p>
                )}
                <h1 className="mt-1.5 text-2xl font-medium tracking-[-0.03em] text-foreground sm:text-3xl">
                    {title}
                </h1>
                {description && (
                    <p className="mt-1.5 max-w-2xl text-[14.5px] leading-relaxed text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {action && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{action}</div>}
        </header>
    );
}
