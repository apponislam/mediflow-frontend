"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogOut, X } from "lucide-react";
import { cn } from "cn";
import type { TUser } from "@/redux/features/auth/authSlice";
import { Skeleton } from "@/components/ui/skeleton";
import {
    getInitials,
    getNavGroupsForRole,
    ROLE_LABELS,
    type DashboardNavGroup,
} from "./nav-config";

type AppSidebarProps = {
    user: TUser | null;
    isUserLoading: boolean;
    unreadCount: number;
    collapsed: boolean;
    onToggleCollapse: () => void;
    mobileOpen: boolean;
    onCloseMobile: () => void;
    isLoggingOut: boolean;
    onLogout: () => void;
};

function BrandMark() {
    return (
        <span
            className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
            aria-hidden="true"
        >
            <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
                <path
                    d="M8 2.75v10.5M2.75 8h10.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
            </svg>
        </span>
    );
}

function SidebarToggleIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="none"
            className={className}
            aria-hidden="true"
        >
            <path
                d="M3.5 5.5h13M3.5 10h9M3.5 14.5h13"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
            />
        </svg>
    );
}

function isItemActive(pathname: string | null, href: string, exact?: boolean) {
    if (!pathname) return false;
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
}

function NavGroupsList({
    groups,
    pathname,
    collapsed,
    unreadCount,
    onNavigate,
}: {
    groups: DashboardNavGroup[];
    pathname: string | null;
    collapsed: boolean;
    unreadCount: number;
    onNavigate?: () => void;
}) {
    return (
        <nav aria-label="Dashboard navigation" className="space-y-5">
            {groups.map((group) => (
                <div key={group.title}>
                    {!collapsed && (
                        <p className="mb-2 px-3 text-[11px] font-medium tracking-[0.07em] text-muted-foreground uppercase">
                            {group.title}
                        </p>
                    )}

                    <ul className="space-y-1">
                        {group.items.map((item) => {
                            const Icon = item.icon;
                            const active = isItemActive(pathname, item.href, item.exact);
                            const badge =
                                item.badgeKey === "notifications" && unreadCount > 0
                                    ? unreadCount > 99
                                        ? "99+"
                                        : String(unreadCount)
                                    : null;

                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        onClick={onNavigate}
                                        title={collapsed ? item.label : undefined}
                                        aria-current={active ? "page" : undefined}
                                        className={cn(
                                            "group relative flex items-center rounded-lg text-[13.5px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                                            collapsed
                                                ? "mx-auto size-10 justify-center"
                                                : "h-9.5 gap-2.5 px-3",
                                            active
                                                ? "bg-accent text-primary"
                                                : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                                        )}
                                    >
                                        {active && !collapsed && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute inset-y-1.5 left-0 w-[2.5px] rounded-full bg-primary"
                                            />
                                        )}

                                        <Icon
                                            className={cn(
                                                "size-4 shrink-0 transition-colors",
                                                active
                                                    ? "text-primary"
                                                    : "text-muted-foreground group-hover:text-foreground"
                                            )}
                                            aria-hidden="true"
                                        />

                                        {!collapsed && (
                                            <>
                                                <span className="truncate">{item.label}</span>
                                                {badge && (
                                                    <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10.5px] font-medium tabular-nums text-primary-foreground">
                                                        {badge}
                                                    </span>
                                                )}
                                            </>
                                        )}

                                        {collapsed && badge && (
                                            <span
                                                aria-label={`${unreadCount} unread notifications`}
                                                className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary"
                                            />
                                        )}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    );
}

function NavGroupsWithPath(props: Omit<Parameters<typeof NavGroupsList>[0], "pathname">) {
    const pathname = usePathname();
    return <NavGroupsList {...props} pathname={pathname} />;
}

function NavSkeleton({ collapsed }: { collapsed: boolean }) {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Loading navigation">
            {[3, 4, 2].map((count, groupIndex) => (
                <div key={groupIndex} className="space-y-2">
                    {!collapsed && <Skeleton className="mx-3 h-2.5 w-16 rounded-full" />}
                    <div className="space-y-1.5">
                        {Array.from({ length: count }).map((_, itemIndex) => (
                            <div
                                key={itemIndex}
                                className={cn(
                                    "flex items-center",
                                    collapsed ? "justify-center py-1" : "gap-2.5 px-3 py-1.5"
                                )}
                            >
                                <Skeleton className="size-4 shrink-0 rounded" />
                                {!collapsed && <Skeleton className="h-3.5 flex-1 rounded-full" />}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

function SidebarContent({
    user,
    isUserLoading,
    unreadCount,
    collapsed,
    isLoggingOut,
    onLogout,
    onNavigate,
    headerAction,
}: {
    user: TUser | null;
    isUserLoading: boolean;
    unreadCount: number;
    collapsed: boolean;
    isLoggingOut: boolean;
    onLogout: () => void;
    onNavigate?: () => void;
    headerAction?: React.ReactNode;
}) {
    const groups = getNavGroupsForRole(user?.role ?? "PATIENT");

    return (
        <div className="flex h-full flex-col bg-card text-foreground">
            {/* Brand header */}
            <div
                className={cn(
                    "flex h-16 shrink-0 items-center border-b border-border",
                    collapsed ? "justify-center px-2" : "justify-between px-4"
                )}
            >
                <Link
                    href="/"
                    onClick={onNavigate}
                    title={collapsed ? "MediFlow" : undefined}
                    className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                    <BrandMark />
                    {!collapsed && (
                        <span className="text-[18px] font-semibold tracking-[-0.035em] text-foreground">
                            mediflow
                        </span>
                    )}
                </Link>
                {!collapsed && headerAction}
            </div>

            {/* Scrollable navigation groups */}
            <div className="flex-1 overflow-y-auto px-3 py-5">
                {isUserLoading ? (
                    <NavSkeleton collapsed={collapsed} />
                ) : user ? (
                    <Suspense
                        fallback={
                            <NavGroupsList
                                groups={groups}
                                pathname={null}
                                collapsed={collapsed}
                                unreadCount={unreadCount}
                                onNavigate={onNavigate}
                            />
                        }
                    >
                        <NavGroupsWithPath
                            groups={groups}
                            collapsed={collapsed}
                            unreadCount={unreadCount}
                            onNavigate={onNavigate}
                        />
                    </Suspense>
                ) : (
                    !collapsed && (
                        <div className="rounded-xl border border-border bg-background p-4 text-[13px] leading-relaxed text-muted-foreground">
                            Sign in to load role-specific navigation and live workspace data.
                            <Link
                                href="/auth/login"
                                onClick={onNavigate}
                                className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-full bg-primary px-4 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                            >
                                Sign in
                            </Link>
                        </div>
                    )
                )}
            </div>

            {/* Footer links & user block */}
            <div className="shrink-0 space-y-3 border-t border-border p-3">
                {!collapsed && (
                    <Link
                        href="/"
                        onClick={onNavigate}
                        className="group flex h-9 items-center justify-between rounded-lg px-3 text-[13px] text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
                    >
                        <span>Back to main site</span>
                        <ArrowUpRight
                            className="size-3.5 opacity-70 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                        />
                    </Link>
                )}

                {isUserLoading ? (
                    <div
                        className={cn(
                            "flex items-center rounded-xl border border-border bg-background p-2.5",
                            collapsed ? "justify-center" : "gap-2.5"
                        )}
                        aria-busy="true"
                        aria-label="Loading account"
                    >
                        <Skeleton className="size-8 shrink-0 rounded-full" />
                        {!collapsed && (
                            <div className="flex-1 space-y-1.5">
                                <Skeleton className="h-3 w-24 rounded-full" />
                                <Skeleton className="h-2.5 w-16 rounded-full" />
                            </div>
                        )}
                    </div>
                ) : user ? (
                    <div
                        className={cn(
                            "rounded-xl border border-border bg-background",
                            collapsed ? "p-1.5" : "p-2.5"
                        )}
                    >
                        <div className={cn("flex items-center", collapsed ? "justify-center" : "gap-2.5")}>
                            <span
                                title={collapsed ? `${user.name} (${ROLE_LABELS[user.role]})` : undefined}
                                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-[11.5px] font-semibold text-primary"
                            >
                                {getInitials(user.name)}
                            </span>

                            {!collapsed && (
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-[13px] font-medium text-foreground">
                                        {user.name}
                                    </p>
                                    <p className="truncate text-[11.5px] text-muted-foreground">
                                        {ROLE_LABELS[user.role] ?? user.role}
                                        {user.patient?.patientCode
                                            ? ` · ${user.patient.patientCode}`
                                            : user.branch?.code
                                              ? ` · ${user.branch.code}`
                                              : ""}
                                    </p>
                                </div>
                            )}

                            {!collapsed && (
                                <button
                                    type="button"
                                    onClick={onLogout}
                                    disabled={isLoggingOut}
                                    title="Sign out"
                                    aria-label="Sign out"
                                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <LogOut className="size-4" aria-hidden="true" />
                                </button>
                            )}
                        </div>

                        {collapsed && (
                            <button
                                type="button"
                                onClick={onLogout}
                                disabled={isLoggingOut}
                                title="Sign out"
                                aria-label="Sign out"
                                className="mt-1.5 flex size-8 w-full cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <LogOut className="size-4" aria-hidden="true" />
                            </button>
                        )}
                    </div>
                ) : null}
            </div>
        </div>
    );
}

export function AppSidebar({
    user,
    isUserLoading,
    unreadCount,
    collapsed,
    onToggleCollapse,
    mobileOpen,
    onCloseMobile,
    isLoggingOut,
    onLogout,
}: AppSidebarProps) {
    return (
        <>
            {/* Desktop persistent rail */}
            <aside
                className={cn(
                    "sticky top-0 hidden h-screen shrink-0 border-r border-border bg-card transition-[width] duration-200 ease-out lg:flex lg:flex-col",
                    collapsed ? "w-18" : "w-64"
                )}
            >
                <SidebarContent
                    user={user}
                    isUserLoading={isUserLoading}
                    unreadCount={unreadCount}
                    collapsed={collapsed}
                    isLoggingOut={isLoggingOut}
                    onLogout={onLogout}
                    headerAction={
                        <button
                            type="button"
                            onClick={onToggleCollapse}
                            aria-label="Collapse sidebar"
                            title="Collapse sidebar"
                            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                            <SidebarToggleIcon className="size-4.5" />
                        </button>
                    }
                />

                {collapsed && (
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        aria-label="Expand sidebar"
                        title="Expand sidebar"
                        className="absolute top-19 -right-3 flex size-6 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-xs transition-colors hover:border-primary/40 hover:text-primary"
                    >
                        <SidebarToggleIcon className="size-3.5" />
                    </button>
                )}
            </aside>

            {/* Mobile drawer backdrop */}
            <div
                onClick={onCloseMobile}
                aria-hidden="true"
                className={cn(
                    "fixed inset-0 z-40 bg-foreground/30 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden",
                    mobileOpen
                        ? "pointer-events-auto opacity-100"
                        : "pointer-events-none opacity-0"
                )}
            />

            {/* Mobile slide-over drawer */}
            <aside
                id="dashboard-mobile-sidebar"
                aria-hidden={!mobileOpen}
                className={cn(
                    "fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-border bg-card shadow-xl transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden",
                    mobileOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <SidebarContent
                    user={user}
                    isUserLoading={isUserLoading}
                    unreadCount={unreadCount}
                    collapsed={false}
                    isLoggingOut={isLoggingOut}
                    onLogout={() => {
                        onCloseMobile();
                        onLogout();
                    }}
                    onNavigate={onCloseMobile}
                    headerAction={
                        <button
                            type="button"
                            onClick={onCloseMobile}
                            aria-label="Close sidebar"
                            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                            <X className="size-4" aria-hidden="true" />
                        </button>
                    }
                />
            </aside>
        </>
    );
}

export default AppSidebar;
