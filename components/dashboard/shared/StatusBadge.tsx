import { cn } from "cn";
import { formatLabel } from "./format";

const TONE_MAP: Record<string, string> = {
    // Positive / completed
    ACTIVE: "bg-success-soft text-success",
    CONFIRMED: "bg-success-soft text-success",
    COMPLETED: "bg-success-soft text-success",
    APPROVED: "bg-success-soft text-success",
    PUBLISHED: "bg-success-soft text-success",
    READY: "bg-success-soft text-success",
    DELIVERED: "bg-success-soft text-success",
    PAID: "bg-success-soft text-success",
    PROCESSED: "bg-success-soft text-success",
    RECEIVED: "bg-info-soft text-info",

    // In-progress / info
    CHECKED_IN: "bg-info-soft text-info",
    IN_PROGRESS: "bg-info-soft text-info",
    CALLED: "bg-info-soft text-info",
    PROCESSING: "bg-info-soft text-info",
    SAMPLE_COLLECTED: "bg-info-soft text-info",
    COLLECTED: "bg-info-soft text-info",
    STORED: "bg-info-soft text-info",
    RESCHEDULED: "bg-info-soft text-info",
    FOLLOW_UP: "bg-info-soft text-info",

    // Pending / warning
    PENDING: "bg-warning-soft text-warning",
    WAITING: "bg-warning-soft text-warning",
    PENDING_APPROVAL: "bg-warning-soft text-warning",
    PARTIALLY_READY: "bg-warning-soft text-warning",
    PARTIALLY_PAID: "bg-warning-soft text-warning",
    PARTIALLY_REFUNDED: "bg-warning-soft text-warning",
    REVISION_REQUESTED: "bg-warning-soft text-warning",
    REQUESTED: "bg-warning-soft text-warning",
    URGENT: "bg-warning-soft text-warning",
    SKIPPED: "bg-warning-soft text-warning",
    DRAFT: "bg-muted text-muted-foreground",

    // Negative / destructive
    CANCELLED: "bg-destructive/10 text-destructive",
    NO_SHOW: "bg-destructive/10 text-destructive",
    REJECTED: "bg-destructive/10 text-destructive",
    FAILED: "bg-destructive/10 text-destructive",
    UNPAID: "bg-destructive/10 text-destructive",
    SUSPENDED: "bg-destructive/10 text-destructive",
    STAT: "bg-destructive/10 text-destructive",
    LEFT_QUEUE: "bg-muted text-muted-foreground",
    INACTIVE: "bg-muted text-muted-foreground",
    REFUNDED: "bg-muted text-muted-foreground",
    REVERSED: "bg-muted text-muted-foreground",
    NORMAL: "bg-muted text-muted-foreground",
    ROUTINE: "bg-muted text-muted-foreground",
};

export function StatusBadge({
    status,
    label,
    className,
}: {
    status: string;
    label?: string;
    className?: string;
}) {
    const tone = TONE_MAP[status] ?? "bg-muted text-muted-foreground";
    return (
        <span
            className={cn(
                "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-medium whitespace-nowrap",
                tone,
                className
            )}
        >
            {label ?? formatLabel(status)}
        </span>
    );
}
