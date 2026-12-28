"use client";

import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import {
    useGetMyNotificationsQuery,
    useMarkAllNotificationsAsReadMutation,
    useMarkNotificationAsReadMutation,
} from "@/redux/features/notification/notificationApi";
import { FormAlert } from "@/components/auth/FormAlert";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "../shared/PageHeader";
import { Pagination } from "../shared/Pagination";
import { EmptyState } from "../shared/EmptyState";
import { formatDateTime, formatLabel } from "../shared/format";

export function NotificationsView() {
    const [page, setPage] = useState(1);
    const [unreadOnly, setUnreadOnly] = useState(false);

    const { data, isLoading, isError } = useGetMyNotificationsQuery({
        page,
        limit: 15,
        ...(unreadOnly ? { unreadOnly: true } : {}),
    });
    const [markAsRead] = useMarkNotificationAsReadMutation();
    const [markAllAsRead, { isLoading: isMarkingAll }] = useMarkAllNotificationsAsReadMutation();

    const items = data?.data ?? [];
    const unreadCount = data?.meta?.unreadCount ?? 0;

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Overview"
                title="Notifications"
                description="Schedule changes, queue turn alerts, diagnostic report updates, and payment confirmations."
                action={
                    <>
                        <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-muted-foreground select-none">
                            <input
                                type="checkbox"
                                checked={unreadOnly}
                                onChange={(e) => {
                                    setUnreadOnly(e.target.checked);
                                    setPage(1);
                                }}
                                className="size-4 rounded accent-primary"
                            />
                            <span>Unread only</span>
                        </label>
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                disabled={isMarkingAll}
                                onClick={() => void markAllAsRead()}
                                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-4 text-[13.5px] font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <CheckCheck className="size-4 text-primary" aria-hidden="true" />
                                <span>Mark all read ({unreadCount})</span>
                            </button>
                        )}
                    </>
                }
            />

            {isError && (
                <FormAlert variant="error">Could not load your notifications.</FormAlert>
            )}

            {isLoading ? (
                <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, idx) => (
                        <Skeleton key={idx} className="h-20 rounded-2xl" />
                    ))}
                </div>
            ) : items.length === 0 ? (
                <EmptyState
                    icon={Bell}
                    title={unreadOnly ? "You're all caught up" : "No notifications yet"}
                    description={
                        unreadOnly
                            ? "There are no unread notifications at the moment."
                            : "Updates about your appointments, queue, and reports will appear here."
                    }
                />
            ) : (
                <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                    {items.map((item) => (
                        <li
                            key={item.id}
                            className={`flex flex-wrap items-start justify-between gap-4 px-5 py-4 transition-colors ${
                                item.isRead ? "bg-card" : "bg-accent/35"
                            }`}
                        >
                            <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    {!item.isRead && (
                                        <span
                                            aria-label="Unread"
                                            className="size-2 shrink-0 rounded-full bg-primary"
                                        />
                                    )}
                                    <p className="text-[14.5px] font-medium text-foreground">
                                        {item.title}
                                    </p>
                                    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                                        {formatLabel(item.type)}
                                    </span>
                                </div>
                                <p className="text-[13.5px] leading-relaxed text-muted-foreground">
                                    {item.message}
                                </p>
                                <p className="text-[12px] tabular-nums text-muted-foreground">
                                    {formatDateTime(item.createdAt)}
                                </p>
                            </div>

                            {!item.isRead && (
                                <button
                                    type="button"
                                    onClick={() => void markAsRead(item.id)}
                                    className="shrink-0 cursor-pointer rounded-lg border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-muted"
                                >
                                    Mark read
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            <Pagination meta={data?.meta} page={page} onPageChange={setPage} />
        </div>
    );
}
