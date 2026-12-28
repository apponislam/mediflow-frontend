import Link from "next/link";
import { ArrowRight } from "lucide-react";

const CARE_LINKS = [
    { label: "Find a doctor", href: "/doctors" },
    { label: "Book a visit", href: "/appointments/book" },
    { label: "Diagnostic tests", href: "/diagnostics" },
    { label: "Live queue", href: "/queue" },
    { label: "Lab reports", href: "/reports" },
];

const BRANCH_ITEMS = [
    { name: "Dhanmondi", note: "24/7 emergency & lab" },
    { name: "Banani", note: "7:00 AM – 10:00 PM" },
    { name: "Uttara", note: "7:30 AM – 10:00 PM" },
    { name: "Mirpur", note: "7:00 AM – 9:30 PM" },
];

const ACCOUNT_LINKS = [
    { label: "Patient sign in", href: "/auth/login" },
    { label: "Staff portal", href: "/dashboard" },
    { label: "All branches", href: "/branches" },
    { label: "Patient rights", href: "/patient-rights" },
];

export function Footer() {
    return (
        <footer className="bg-surface-footer text-footer-foreground">
            <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
                {/* Editorial opening row */}
                <div className="flex flex-col gap-8 border-b border-footer-border pt-16 pb-14 sm:pt-20 sm:pb-16 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-xl">
                        <h2 className="text-3xl leading-[1.08] font-medium tracking-[-0.035em] text-footer-foreground sm:text-4xl lg:text-[44px]">Calm, connected care across every branch.</h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-6">
                        <Link href="/appointments/book" className="group inline-flex h-12 items-center gap-2 rounded-full bg-footer-foreground px-6 text-sm font-medium text-surface-footer transition-colors duration-200 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-foreground/60 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-footer">
                            <span>Book a visit</span>
                            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                        </Link>

                        <Link href="/queue" className="border-b border-footer-border pb-1 text-sm font-medium text-footer-link transition-colors duration-200 hover:border-footer-foreground hover:text-footer-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-footer-foreground/50">
                            Check today&apos;s queue
                        </Link>
                    </div>
                </div>

                {/* Clean 4-column typographic directory */}
                <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-16">
                    <div className="lg:col-span-3">
                        <h3 className="text-xs font-medium tracking-[0.06em] text-footer-muted uppercase">Care</h3>
                        <ul className="mt-5 space-y-3">
                            {CARE_LINKS.map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href} className="text-[15px] text-footer-link transition-colors duration-200 hover:text-footer-foreground">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="lg:col-span-3">
                        <h3 className="text-xs font-medium tracking-[0.06em] text-footer-muted uppercase">Branches</h3>
                        <ul className="mt-5 space-y-3.5">
                            {BRANCH_ITEMS.map((branch) => (
                                <li key={branch.name} className="leading-snug">
                                    <Link href="/branches" className="text-[15px] text-footer-link transition-colors duration-200 hover:text-footer-foreground">
                                        {branch.name}
                                    </Link>
                                    <p className="mt-0.5 text-[13px] tabular-nums text-footer-muted">{branch.note}</p>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="lg:col-span-3">
                        <h3 className="text-xs font-medium tracking-[0.06em] text-footer-muted uppercase">Portals</h3>
                        <ul className="mt-5 space-y-3">
                            {ACCOUNT_LINKS.map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href} className="text-[15px] text-footer-link transition-colors duration-200 hover:text-footer-foreground">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="lg:col-span-3">
                        <h3 className="text-xs font-medium tracking-[0.06em] text-footer-muted uppercase">Contact</h3>
                        <div className="mt-5 space-y-4 text-[15px]">
                            <div>
                                <a href="tel:+8801722779803" className="font-medium tabular-nums text-footer-foreground transition-colors hover:text-white">
                                    +8801722779803
                                </a>
                                <p className="mt-0.5 text-[13px] text-footer-muted">24/7 patient helpline</p>
                            </div>

                            <div>
                                <a href="mailto:mediflow@apponislam.com" className="text-footer-link transition-colors hover:text-footer-foreground">
                                    mediflow@apponislam.com
                                </a>
                            </div>

                            <p className="max-w-60 text-[13px] leading-relaxed text-footer-muted">
                                House 24, Road 7, Dhanmondi
                                <br />
                                Dhaka 1205
                            </p>
                        </div>
                    </div>
                </div>

                {/* Quiet architectural wordmark anchor */}
                <div className="footer-wordmark-wrap overflow-hidden border-t border-footer-border pt-6 pb-4 select-none sm:pt-8 sm:pb-6" aria-hidden="true">
                    <p className="footer-wordmark text-center font-semibold whitespace-nowrap text-footer-watermark">mediflow</p>
                </div>

                {/* Baseline meta row */}
                <div className="flex flex-col gap-4 border-t border-footer-border py-6 text-[13px] text-footer-muted sm:flex-row sm:items-center sm:justify-between">
                    <p>© 2026 MediFlow Healthcare. Fictional demonstration data only.</p>
                    <div className="flex flex-wrap items-center gap-6">
                        <Link href="/privacy" className="transition-colors hover:text-footer-foreground">
                            Privacy
                        </Link>
                        <Link href="/terms" className="transition-colors hover:text-footer-foreground">
                            Terms
                        </Link>
                        <Link href="/patient-rights" className="transition-colors hover:text-footer-foreground">
                            Patient rights
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
