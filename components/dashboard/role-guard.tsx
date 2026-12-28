"use client";

import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import type { UserRole } from "@/redux/features/auth/authSlice";
import { DASHBOARD_NAV_GROUPS, ROLE_LABELS } from "./nav-config";

type RoleGuardProps = {
    role: UserRole;
    allowedRoles?: readonly UserRole[];
    children: ReactNode;
};

function findMatchedNavItem(pathname: string) {
    // Check exact / longer paths first so /dashboard/audit-logs matches before /dashboard
    const items = DASHBOARD_NAV_GROUPS.flatMap((group) => group.items).sort(
        (a, b) => b.href.length - a.href.length
    );

    return items.find((item) =>
        item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`)
    );
}

function AccessRestricted({ role }: { role: UserRole }) {
    return (
        <div className="mx-auto flex max-w-md flex-col items-start rounded-2xl border border-border bg-card p-8 sm:mt-16">
            <span className="flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                <ShieldAlert className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-5 text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                Access restricted
            </p>
            <h1 className="mt-2 text-2xl font-medium tracking-[-0.03em] text-foreground">
                You don&apos;t have permission to view this page
            </h1>
            <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted-foreground">
                Your account is signed in as{" "}
                <span className="font-medium text-foreground">
                    {ROLE_LABELS[role] ?? role}
                </span>
                . If you believe this is a mistake, contact your branch administrator.
            </p>
            <Link
                href="/dashboard"
                className="group mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
            >
                <ArrowLeft
                    className="size-4 transition-transform duration-150 group-hover:-translate-x-0.5"
                    aria-hidden="true"
                />
                <span>Back to overview</span>
            </Link>
        </div>
    );
}

function RoleGuardInner({ role, allowedRoles, children }: RoleGuardProps) {
    const pathname = usePathname();

    if (allowedRoles) {
        return allowedRoles.includes(role) ? (
            <>{children}</>
        ) : (
            <AccessRestricted role={role} />
        );
    }

    const matched = pathname ? findMatchedNavItem(pathname) : undefined;
    if (matched && !matched.roles.includes(role)) {
        return <AccessRestricted role={role} />;
    }

    return <>{children}</>;
}

export function RoleGuard(props: RoleGuardProps) {
    return (
        <Suspense fallback={<>{props.children}</>}>
            <RoleGuardInner {...props} />
        </Suspense>
    );
}
