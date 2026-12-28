import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const CARE_HIGHLIGHTS = [
    {
        title: "Conflict-free scheduling",
        description: "Real-time slot availability across every branch.",
    },
    {
        title: "Live queue visibility",
        description: "Track your serial number before arriving at the center.",
    },
    {
        title: "Digital lab reports",
        description: "Review and download verified diagnostic results anytime.",
    },
];

function LogoMark({ inverted = false }: { inverted?: boolean }) {
    return (
        <span className={inverted ? "flex size-7 shrink-0 items-center justify-center rounded-full bg-footer-foreground text-surface-footer" : "flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"} aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
                <path d="M8 2.75v10.5M2.75 8h10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
        </span>
    );
}

export function AuthShell({ children }: { children: ReactNode }) {
    return (
        <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-12">
            {/* Left editorial brand panel (desktop) */}
            <aside className="hidden flex-col justify-between bg-surface-footer px-10 py-10 text-footer-foreground lg:col-span-5 lg:flex xl:px-14 xl:py-12">
                <Link href="/" className="inline-flex w-fit items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-foreground/60 focus-visible:ring-offset-4 focus-visible:ring-offset-surface-footer">
                    <LogoMark inverted />
                    <span className="text-[19px] font-semibold tracking-[-0.035em] text-footer-foreground">mediflow</span>
                </Link>

                <div className="my-auto max-w-md py-12">
                    <p className="text-3xl leading-[1.12] font-medium tracking-[-0.035em] text-footer-foreground xl:text-[38px]">Your appointments, queue status, and reports in one calm place.</p>

                    <dl className="mt-10 divide-y divide-footer-border border-y border-footer-border">
                        {CARE_HIGHLIGHTS.map((item) => (
                            <div key={item.title} className="py-4">
                                <dt className="text-[14.5px] font-medium text-footer-foreground">{item.title}</dt>
                                <dd className="mt-1 text-[13.5px] leading-relaxed text-footer-muted">{item.description}</dd>
                            </div>
                        ))}
                    </dl>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-footer-border pt-6 text-[13px] text-footer-muted">
                    <span>© 2026 MediFlow Healthcare</span>
                    <a href="tel:+8801722779803" className="tabular-nums transition-colors hover:text-footer-foreground">
                        +8801722779803
                    </a>
                </div>
            </aside>

            {/* Right form column */}
            <div className="flex min-h-screen flex-col lg:col-span-7">
                <header className="flex items-center justify-between px-5 pt-6 sm:px-8 lg:px-12 lg:pt-8">
                    <Link href="/" className="inline-flex items-center gap-2.5 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background">
                        <LogoMark />
                        <span className="text-[18px] font-semibold tracking-[-0.035em] text-foreground">mediflow</span>
                    </Link>

                    <Link href="/" className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background lg:ml-0">
                        <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
                        <span>Back to home</span>
                    </Link>
                </header>

                <main className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8 lg:px-12">
                    <div className="w-full max-w-[440px]">{children}</div>
                </main>

                <footer className="px-5 pb-6 text-center text-[12.5px] text-muted-foreground sm:px-8 lg:px-12 lg:pb-8 lg:text-left">Protected patient &amp; staff access. Fictional demonstration data only.</footer>
            </div>
        </div>
    );
}
