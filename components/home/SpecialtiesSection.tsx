import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const SPECIALTIES = ["Cardiology", "Internal Medicine", "Pediatrics", "Gynecology & Obstetrics", "Orthopedics", "Neurology"];

const DIAGNOSTIC_TESTS = [
    { name: "Complete Blood Count (CBC)", turnaround: "Same day" },
    { name: "Lipid & Diabetes Panel", turnaround: "Same day" },
    { name: "Thyroid Function (TSH, T3, T4)", turnaround: "24 hours" },
    { name: "Liver & Kidney Profile", turnaround: "Same day" },
    { name: "Digital X-Ray & ECG", turnaround: "2 hours" },
];

export function SpecialtiesSection() {
    return (
        <section className="border-b border-border bg-background">
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
                <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
                    {/* Consultations */}
                    <div className="lg:col-span-5">
                        <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">Consultations</p>
                        <h2 className="mt-3 text-3xl leading-[1.1] font-medium tracking-[-0.035em] text-foreground sm:text-4xl">Specialists across departments.</h2>
                        <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">Compare available consultation hours across branches and reserve a verified slot before you travel.</p>

                        <ul className="mt-8 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                            {SPECIALTIES.map((specialty) => (
                                <li key={specialty} className="border-b border-border/80 py-2.5 text-[15px] text-foreground">
                                    {specialty}
                                </li>
                            ))}
                        </ul>

                        <Link href="/doctors" className="group mt-7 inline-flex items-center gap-1.5 border-b border-foreground/30 pb-1 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary">
                            <span>Browse all doctors</span>
                            <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                        </Link>
                    </div>

                    {/* Diagnostic lab list */}
                    <div className="lg:col-span-6 lg:col-start-7">
                        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                            <div className="flex items-end justify-between gap-4 border-b border-border pb-5">
                                <div>
                                    <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">Diagnostics</p>
                                    <h3 className="mt-2 text-2xl font-medium tracking-tight text-foreground">Common lab tests</h3>
                                </div>
                                <span className="hidden text-xs font-medium text-muted-foreground sm:inline">Typical turnaround</span>
                            </div>

                            <ul className="divide-y divide-border">
                                {DIAGNOSTIC_TESTS.map((test) => (
                                    <li key={test.name} className="flex items-center justify-between gap-4 py-4">
                                        <span className="text-[14.5px] font-medium text-foreground">{test.name}</span>
                                        <span className="shrink-0 text-[13px] tabular-nums text-muted-foreground">{test.turnaround}</span>
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-4 border-t border-border pt-5">
                                <Link href="/diagnostics" className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-primary transition-colors hover:text-brand-hover">
                                    <span>Explore diagnostic catalog</span>
                                    <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
