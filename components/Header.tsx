"use client";

import {
    Suspense,
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    ArrowUpRight,
    CalendarCheck,
    ChevronDown,
    FileText,
    LayoutDashboard,
    LogOut,
    Settings,
} from "lucide-react";
import { cn } from "cn";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
    currentUser,
    logOut,
    type TUser,
    type UserRole,
} from "@/redux/features/auth/authSlice";
import { useLogoutMutation } from "@/redux/features/auth/authApi";
import { baseApi } from "@/redux/api/baseApi";

const emptySubscribe = () => () => {};
function useIsHydrated() {
    return useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );
}

const NAV_ITEMS = [
    { label: "Doctors", href: "/doctors" },
    { label: "Diagnostics", href: "/diagnostics" },
    { label: "Queue", href: "/queue" },
    { label: "Branches", href: "/branches" },
    { label: "Reports", href: "/reports" },
] as const;

const ROLE_LABELS: Record<UserRole, string> = {
    SUPER_ADMIN: "Super Admin",
    ADMIN: "Admin",
    DOCTOR: "Doctor",
    RECEPTIONIST: "Receptionist",
    LAB_TECHNICIAN: "Lab Technician",
    LAB_MANAGER: "Lab Manager",
    ACCOUNTANT: "Accountant",
    PATIENT: "Patient",
};

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "MF";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAccountLinks(role: UserRole) {
    const dashboardLabel = role === "PATIENT" ? "My portal" : "Dashboard";
    return [
        { label: dashboardLabel, href: "/dashboard", icon: LayoutDashboard },
        { label: "Appointments", href: "/appointments", icon: CalendarCheck },
        { label: "Lab reports", href: "/reports", icon: FileText },
        { label: "Account settings", href: "/settings", icon: Settings },
    ];
}

function isRouteActive(pathname: string, href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
}

function BrandMark() {
    return (
        <span
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 ease-out group-hover:scale-95"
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

function DesktopNavList({ pathname }: { pathname: string | null }) {
    return (
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
            {NAV_ITEMS.map((item) => {
                const active = pathname ? isRouteActive(pathname, item.href) : false;
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            "group relative py-1 text-[14px] font-medium tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background",
                            active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        {item.label}
                        <span
                            aria-hidden="true"
                            className={cn(
                                "absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left bg-primary transition-transform duration-300 ease-out",
                                active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                            )}
                        />
                    </Link>
                );
            })}
        </nav>
    );
}

function DesktopNav() {
    const pathname = usePathname();
    return <DesktopNavList pathname={pathname} />;
}

function MobileNavList({ pathname, onNavigate }: { pathname: string | null; onNavigate: () => void }) {
    return (
        <nav aria-label="Mobile navigation" className="flex flex-col">
            {NAV_ITEMS.map((item) => {
                const active = pathname ? isRouteActive(pathname, item.href) : false;
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            "group flex items-center justify-between border-b border-border/80 py-5 text-[28px] leading-none font-medium tracking-[-0.03em] transition-colors duration-200",
                            active ? "text-primary" : "text-foreground hover:text-primary"
                        )}
                    >
                        <span>{item.label}</span>
                        <ArrowUpRight
                            className={cn(
                                "size-5 transition-all duration-200",
                                active
                                    ? "text-primary"
                                    : "text-muted-foreground/50 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                            )}
                            aria-hidden="true"
                        />
                    </Link>
                );
            })}
        </nav>
    );
}

function MobileNav({ onNavigate }: { onNavigate: () => void }) {
    const pathname = usePathname();
    return <MobileNavList pathname={pathname} onNavigate={onNavigate} />;
}

function UserMenu({
    user,
    isLoggingOut,
    onLogout,
}: {
    user: TUser;
    isLoggingOut: boolean;
    onLogout: () => void;
}) {
    const [open, setOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const firstName = user.name.trim().split(/\s+/)[0] || "Account";
    const initials = getInitials(user.name);
    const roleLabel = ROLE_LABELS[user.role] ?? user.role;
    const links = getAccountLinks(user.role);

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };

        document.addEventListener("mousedown", onPointerDown);
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("mousedown", onPointerDown);
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    return (
        <div ref={menuRef} className="relative hidden lg:block">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-haspopup="menu"
                aria-controls="header-account-menu"
                className={cn(
                    "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-[13.5px] font-medium text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    open
                        ? "border-primary/40 bg-accent/60"
                        : "border-border bg-card hover:border-foreground/25 hover:bg-muted/60"
                )}
            >
                <span className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-accent text-[11.5px] font-semibold tracking-tight text-primary">
                    {initials}
                </span>
                <span className="max-w-[110px] truncate">{firstName}</span>
                <ChevronDown
                    className={cn(
                        "size-3.5 text-muted-foreground transition-transform duration-200",
                        open && "rotate-180"
                    )}
                    aria-hidden="true"
                />
            </button>

            <div
                id="header-account-menu"
                role="menu"
                aria-hidden={!open}
                className={cn(
                    "absolute right-0 mt-2 w-68 origin-top-right rounded-2xl border border-border bg-card p-2 shadow-[0_14px_40px_-12px_rgba(21,27,25,0.14)] transition-all duration-150 ease-out",
                    open
                        ? "pointer-events-auto scale-100 opacity-100"
                        : "pointer-events-none scale-95 opacity-0"
                )}
            >
                <div className="border-b border-border px-3 pt-2 pb-3">
                    <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-[14px] font-medium text-foreground">
                            {user.name}
                        </p>
                        <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-primary">
                            {roleLabel}
                        </span>
                    </div>
                    <p className="mt-0.5 truncate text-[12.5px] text-muted-foreground">
                        {user.email}
                    </p>
                    {user.patient?.patientCode && (
                        <p className="mt-2 font-mono text-[11.5px] tabular-nums text-muted-foreground">
                            ID: <span className="text-foreground">{user.patient.patientCode}</span>
                        </p>
                    )}
                    {!user.isEmailVerified && (
                        <p className="mt-2 text-[11.5px] font-medium text-warning">
                            Email verification pending
                        </p>
                    )}
                </div>

                <div className="py-1.5">
                    {links.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                role="menuitem"
                                tabIndex={open ? 0 : -1}
                                onClick={() => setOpen(false)}
                                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                            >
                                <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>

                <div className="border-t border-border pt-1.5">
                    <button
                        type="button"
                        role="menuitem"
                        tabIndex={open ? 0 : -1}
                        disabled={isLoggingOut}
                        onClick={() => {
                            setOpen(false);
                            onLogout();
                        }}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13.5px] text-destructive transition-colors hover:bg-destructive/8 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <LogOut className="size-4" aria-hidden="true" />
                        <span>{isLoggingOut ? "Signing out..." : "Sign out"}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export function Header() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const user = useAppSelector(currentUser);
    const isHydrated = useIsHydrated();
    const [logoutApi, { isLoading: isLoggingOut }] = useLogoutMutation();

    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const activeUser = isHydrated ? user : null;

    const handleLogout = async () => {
        try {
            await logoutApi().unwrap();
        } catch {
            // Even if the server cookie is already gone, clear local state cleanly
        } finally {
            dispatch(logOut());
            dispatch(baseApi.util.resetApiState());
            setMenuOpen(false);
            router.push("/");
        }
    };

    useEffect(() => {
        const onScroll = () => {
            const y = window.scrollY;
            setScrolled((prev) => (prev ? y > 10 : y > 40));
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        if (!menuOpen) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMenuOpen(false);
        };

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [menuOpen]);

    const closeMenu = () => setMenuOpen(false);

    return (
        <>
            <header
                className={cn(
                    "sticky top-0 z-50 w-full transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-out",
                    menuOpen
                        ? "border-b border-border bg-background"
                        : scrolled
                          ? "border-b border-border/90 bg-background/90 shadow-[0_1px_12px_rgba(21,27,25,0.05)] backdrop-blur-md"
                          : "border-b border-transparent bg-background/95"
                )}
            >
                <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
                    {/* Wordmark */}
                    <Link
                        href="/"
                        onClick={closeMenu}
                        className="group inline-flex shrink-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                    >
                        <BrandMark />
                        <span className="text-[19px] font-semibold tracking-[-0.035em] text-foreground">
                            mediflow
                        </span>
                    </Link>

                    {/* Center desktop navigation */}
                    <Suspense fallback={<DesktopNavList pathname={null} />}>
                        <DesktopNav />
                    </Suspense>

                    {/* Right actions */}
                    <div className="flex items-center gap-3.5 sm:gap-4">
                        {activeUser ? (
                            <UserMenu
                                user={activeUser}
                                isLoggingOut={isLoggingOut}
                                onLogout={() => void handleLogout()}
                            />
                        ) : (
                            <Link
                                href="/auth/login"
                                className="hidden text-[14px] font-medium tracking-[-0.01em] text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background lg:inline-flex"
                            >
                                Sign in
                            </Link>
                        )}

                        <Link
                            href="/appointments/book"
                            className="hidden h-10 items-center justify-center rounded-full bg-primary px-5 text-[13.5px] font-medium tracking-[-0.01em] text-primary-foreground transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:inline-flex"
                        >
                            Book visit
                        </Link>

                        {/* Minimal two-line hamburger toggle */}
                        <button
                            type="button"
                            onClick={() => setMenuOpen((prev) => !prev)}
                            aria-label={menuOpen ? "Close menu" : "Open menu"}
                            aria-expanded={menuOpen}
                            aria-controls="mobile-nav-sheet"
                            className="relative flex size-10 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 lg:hidden"
                        >
                            <span className="sr-only">
                                {menuOpen ? "Close menu" : "Open menu"}
                            </span>
                            <span className="relative h-3 w-5" aria-hidden="true">
                                <span
                                    className={cn(
                                        "absolute inset-x-0 h-[1.5px] bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                                        menuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0.5"
                                    )}
                                />
                                <span
                                    className={cn(
                                        "absolute inset-x-0 h-[1.5px] bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                                        menuOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0.5"
                                    )}
                                />
                            </span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Editorial full-height mobile sheet (rendered outside header so backdrop-blur never clips fixed positioning) */}
            <div
                id="mobile-nav-sheet"
                aria-hidden={!menuOpen}
                className={cn(
                    "fixed inset-0 z-40 flex flex-col bg-background transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden",
                    menuOpen
                        ? "pointer-events-auto translate-y-0 opacity-100"
                        : "pointer-events-none -translate-y-3 opacity-0"
                )}
            >
                <div className="flex flex-1 flex-col justify-between overflow-y-auto px-5 pt-24 pb-8 sm:px-8">
                    <div>
                        {activeUser && (
                            <div className="mb-4 flex items-center gap-3.5 rounded-2xl border border-border bg-card p-4">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-primary">
                                    {getInitials(activeUser.name)}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="truncate text-[14.5px] font-medium text-foreground">
                                            {activeUser.name}
                                        </p>
                                        <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-primary">
                                            {ROLE_LABELS[activeUser.role] ?? activeUser.role}
                                        </span>
                                    </div>
                                    <p className="truncate text-[12.5px] text-muted-foreground">
                                        {activeUser.email}
                                    </p>
                                </div>
                            </div>
                        )}

                        <Suspense fallback={<MobileNavList pathname={null} onNavigate={closeMenu} />}>
                            <MobileNav onNavigate={closeMenu} />
                        </Suspense>
                    </div>

                    <div className="mt-10 space-y-6">
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Link
                                href="/appointments/book"
                                onClick={closeMenu}
                                className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                            >
                                Book visit
                            </Link>
                            {activeUser ? (
                                <>
                                    <Link
                                        href="/dashboard"
                                        onClick={closeMenu}
                                        className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                                    >
                                        {activeUser.role === "PATIENT" ? "My portal" : "Dashboard"}
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => void handleLogout()}
                                        disabled={isLoggingOut}
                                        className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-destructive/25 px-6 text-sm font-medium text-destructive transition-colors hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <LogOut className="size-4" aria-hidden="true" />
                                        <span>{isLoggingOut ? "Signing out..." : "Sign out"}</span>
                                    </button>
                                </>
                            ) : (
                                <Link
                                    href="/auth/login"
                                    onClick={closeMenu}
                                    className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                                >
                                    Sign in
                                </Link>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-xs text-muted-foreground">
                            <a
                                href="tel:+8801722779803"
                                className="font-medium tabular-nums text-foreground transition-colors hover:text-primary"
                            >
                                +8801722779803
                            </a>
                            <span>Daily, 7:00 AM – 10:00 PM</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Header;
