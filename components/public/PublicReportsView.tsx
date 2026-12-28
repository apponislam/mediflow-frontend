"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { currentUser, setRedirectPath } from "@/redux/features/auth/authSlice";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportsView } from "@/components/dashboard/modules/ReportsView";

const emptySubscribe = () => () => {};
function useIsHydrated() {
    return useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );
}

export function PublicReportsView() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const user = useAppSelector(currentUser);
    const isHydrated = useIsHydrated();

    if (!isHydrated) {
        return (
            <div className="mx-auto w-full max-w-7xl space-y-6 px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
                <Skeleton className="h-10 w-64 rounded-lg" />
                <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
                <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-8 sm:p-10">
                    <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                        Patient reports
                    </p>
                    <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-foreground">
                        Sign in to view your lab reports
                    </h1>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                        Diagnostic reports contain sensitive medical information and require
                        authentication before viewing or downloading.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            dispatch(setRedirectPath("/reports"));
                            router.push("/auth/login");
                        }}
                        className="group mt-7 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                    >
                        <span>Sign in to MediFlow</span>
                        <ArrowRight
                            className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </div>
        );
    }

    if (user.role !== "PATIENT") {
        return (
            <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
                <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-8 sm:p-10">
                    <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                        Staff access
                    </p>
                    <h1 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-foreground">
                        Manage lab reports in your workspace
                    </h1>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                        You&apos;re signed in with a staff account. Use the Lab orders page inside
                        your dashboard to enter, review, and approve diagnostic reports.
                    </p>
                    <Link
                        href="/dashboard/lab-orders"
                        className="group mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                    >
                        <span>Open lab orders</span>
                        <ArrowRight
                            className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                            aria-hidden="true"
                        />
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
            <ReportsView />
        </div>
    );
}
