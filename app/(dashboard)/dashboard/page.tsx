import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
    title: "Dashboard — MediFlow",
    description: "MediFlow role-based healthcare and diagnostic workspace.",
};

const QUICK_ACTIONS = [
    {
        title: "Appointments",
        description: "Review upcoming visits, reschedule, or manage check-ins.",
        href: "/dashboard/appointments",
    },
    {
        title: "Live queue",
        description: "Follow serial progress and estimated wait times in real time.",
        href: "/dashboard/queue",
    },
    {
        title: "Diagnostics",
        description: "Browse tests, track lab orders, and review reports.",
        href: "/dashboard/diagnostics",
    },
    {
        title: "Notifications",
        description: "Check schedule changes, queue calls, and report alerts.",
        href: "/dashboard/notifications",
    },
];

export default function DashboardPage() {
    return (
        <div className="space-y-8">
            <header className="border-b border-border pb-6">
                <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    Overview
                </p>
                <h1 className="mt-2 text-3xl font-medium tracking-[-0.03em] text-foreground">
                    Welcome to your workspace
                </h1>
                <p className="mt-2 max-w-2xl text-[14.5px] text-muted-foreground">
                    Use the sidebar to jump between modules available for your role.
                </p>
            </header>

            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {QUICK_ACTIONS.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-[15px] font-medium text-foreground group-hover:text-primary">
                                {item.title}
                            </h2>
                            <ArrowUpRight
                                className="size-4 text-muted-foreground/70 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                            {item.description}
                        </p>
                    </Link>
                ))}
            </section>
        </div>
    );
}
