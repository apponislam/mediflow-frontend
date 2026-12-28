import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

const DASHBOARD_LINKS = [
    {
        title: "Overview",
        description: "Return to your role-based workspace summary.",
        href: "/dashboard",
    },
    {
        title: "Appointments",
        description: "Check scheduled visits and consultation slots.",
        href: "/dashboard/appointments",
    },
    {
        title: "Live queue",
        description: "Track active serial progress across branches.",
        href: "/dashboard/queue",
    },
    {
        title: "Notifications",
        description: "View recent schedule and report alerts.",
        href: "/dashboard/notifications",
    },
];

export default function DashboardNotFound() {
    return (
        <div className="mx-auto flex w-full max-w-4xl flex-col justify-center py-10 sm:py-16">
            <div className="rounded-2xl border border-border bg-card p-8 sm:p-12">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-lg">
                        <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase tabular-nums">
                            Dashboard · Error 404
                        </p>
                        <h1 className="mt-3 text-3xl leading-[1.1] font-medium tracking-[-0.03em] text-foreground sm:text-4xl">
                            This dashboard page wasn&apos;t found.
                        </h1>
                        <p className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground">
                            The route may not exist yet or the link may be outdated. Jump back
                            to your workspace overview or choose a section below.
                        </p>
                    </div>

                    <p
                        aria-hidden="true"
                        className="text-6xl leading-none font-medium tracking-[-0.06em] tabular-nums text-primary/15 select-none sm:text-7xl"
                    >
                        404
                    </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                    <Link
                        href="/dashboard"
                        className="group inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-[13.5px] font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
                    >
                        <ArrowLeft
                            className="size-4 transition-transform duration-150 group-hover:-translate-x-0.5"
                            aria-hidden="true"
                        />
                        <span>Back to dashboard</span>
                    </Link>

                    <Link
                        href="/"
                        className="border-b border-border pb-0.5 text-[13.5px] font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                        Go to main site
                    </Link>
                </div>

                <nav
                    aria-label="Dashboard quick links"
                    className="mt-10 grid gap-4 border-t border-border pt-7 sm:grid-cols-2"
                >
                    {DASHBOARD_LINKS.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="group rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/40"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[14px] font-medium text-foreground group-hover:text-primary">
                                    {item.title}
                                </span>
                                <ArrowUpRight
                                    className="size-4 text-muted-foreground/70 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                                    aria-hidden="true"
                                />
                            </div>
                            <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                                {item.description}
                            </p>
                        </Link>
                    ))}
                </nav>
            </div>
        </div>
    );
}
