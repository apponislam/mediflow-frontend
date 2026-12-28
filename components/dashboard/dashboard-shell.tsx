"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Bell, Menu } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
    currentToken,
    currentUser,
    logOut,
    setRedirectPath,
    updateUserState,
} from "@/redux/features/auth/authSlice";
import { useGetMeQuery, useLogoutMutation } from "@/redux/features/auth/authApi";
import { useGetMyNotificationsQuery } from "@/redux/features/notification/notificationApi";
import { baseApi } from "@/redux/api/baseApi";
import { Skeleton } from "@/components/ui/skeleton";
import { AppSidebar } from "./app-sidebar";
import { ROLE_LABELS } from "./nav-config";
import { RoleGuard } from "./role-guard";

const emptySubscribe = () => () => {};
function useIsHydrated() {
    return useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );
}

export function DashboardShell({ children }: { children: ReactNode }) {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const user = useAppSelector(currentUser);
    const token = useAppSelector(currentToken);
    const isHydrated = useIsHydrated();
    const [logoutApi, { isLoading: isLoggingOut }] = useLogoutMutation();

    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const shouldFetchMe = isHydrated && Boolean(token) && !user;
    const {
        data: meData,
        isLoading: isMeLoading,
        isFetching: isMeFetching,
    } = useGetMeQuery(undefined, { skip: !shouldFetchMe });

    useEffect(() => {
        if (meData?.data) {
            dispatch(updateUserState(meData.data));
        }
    }, [meData, dispatch]);

    const activeUser = isHydrated ? (user ?? meData?.data ?? null) : null;
    const isUserLoading = !isHydrated || (shouldFetchMe && (isMeLoading || isMeFetching));

    const { data: notificationData } = useGetMyNotificationsQuery(
        { unreadOnly: true, limit: 1 },
        { skip: !isHydrated || !activeUser || !token }
    );
    const unreadCount = notificationData?.meta?.unreadCount ?? 0;

    useEffect(() => {
        if (!mobileOpen) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMobileOpen(false);
        };

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [mobileOpen]);

    const handleLogout = async () => {
        try {
            await logoutApi().unwrap();
        } catch {
            // Clear local auth state even if cookie is already expired
        } finally {
            dispatch(logOut());
            dispatch(baseApi.util.resetApiState());
            setMobileOpen(false);
            router.push("/auth/login");
        }
    };

    const handleSignInRedirect = () => {
        dispatch(setRedirectPath("/dashboard"));
        router.push("/auth/login");
    };

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <AppSidebar
                user={activeUser}
                isUserLoading={isUserLoading}
                unreadCount={unreadCount}
                collapsed={collapsed}
                onToggleCollapse={() => setCollapsed((prev) => !prev)}
                mobileOpen={mobileOpen}
                onCloseMobile={() => setMobileOpen(false)}
                isLoggingOut={isLoggingOut}
                onLogout={() => void handleLogout()}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                {/* Sticky workspace topbar */}
                <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open navigation menu"
                            aria-expanded={mobileOpen}
                            aria-controls="dashboard-mobile-sidebar"
                            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted lg:hidden"
                        >
                            <Menu className="size-4" aria-hidden="true" />
                        </button>

                        {isUserLoading ? (
                            <Skeleton className="h-4 w-36 rounded-full" />
                        ) : activeUser ? (
                            <div className="flex min-w-0 items-center gap-2.5">
                                <span className="truncate text-[14px] font-medium text-foreground">
                                    {activeUser.role === "PATIENT"
                                        ? "Patient portal"
                                        : "MediFlow workspace"}
                                </span>
                                <span className="hidden rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-primary sm:inline-flex">
                                    {ROLE_LABELS[activeUser.role] ?? activeUser.role}
                                </span>
                            </div>
                        ) : (
                            <span className="text-[14px] font-medium text-foreground">
                                MediFlow workspace
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2.5">
                        {isUserLoading ? (
                            <Skeleton className="size-9 rounded-lg" />
                        ) : activeUser ? (
                            <Link
                                href="/dashboard/notifications"
                                aria-label={
                                    unreadCount > 0
                                        ? `Notifications (${unreadCount} unread)`
                                        : "Notifications"
                                }
                                className="relative flex size-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
                            >
                                <Bell className="size-4" aria-hidden="true" />
                                {unreadCount > 0 && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute top-2 right-2 size-1.5 rounded-full bg-primary"
                                    />
                                )}
                            </Link>
                        ) : null}

                        <Link
                            href="/"
                            className="hidden h-9 items-center rounded-lg border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted sm:inline-flex"
                        >
                            Main site
                        </Link>
                    </div>
                </header>

                {/* Main dashboard content */}
                <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    {isUserLoading ? (
                        <div className="space-y-6" aria-busy="true" aria-label="Loading workspace">
                            <div className="space-y-2">
                                <Skeleton className="h-3 w-24 rounded-full" />
                                <Skeleton className="h-8 w-64 rounded-lg" />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {Array.from({ length: 4 }).map((_, index) => (
                                    <Skeleton key={index} className="h-28 rounded-2xl" />
                                ))}
                            </div>
                            <Skeleton className="h-64 rounded-2xl" />
                        </div>
                    ) : !activeUser ? (
                        <div className="mx-auto flex max-w-md flex-col items-start justify-center rounded-2xl border border-border bg-card p-8 sm:mt-16">
                            <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                                Protected workspace
                            </p>
                            <h1 className="mt-2.5 text-2xl font-medium tracking-[-0.03em] text-foreground">
                                Sign in to continue
                            </h1>
                            <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                                Access your role-based dashboard for appointments, live queue
                                controls, lab reports, and operations.
                            </p>
                            <button
                                type="button"
                                onClick={handleSignInRedirect}
                                className="group mt-6 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                            >
                                <span>Sign in to MediFlow</span>
                                <ArrowRight
                                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    ) : (
                        <RoleGuard role={activeUser.role}>{children}</RoleGuard>
                    )}
                </main>
            </div>
        </div>
    );
}
