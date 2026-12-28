import Link from "next/link";
import { ArrowRight } from "lucide-react";

const QUEUE_ROWS = [
  { label: "Doctor", value: "Dr. Farhana Kabir" },
  { label: "Chamber", value: "Room 304 · On schedule" },
  { label: "Lab status", value: "CBC report ready" },
];

const QUICK_FACTS = [
  { value: "4", label: "Branches across Dhaka" },
  { value: "Same-day", label: "Routine lab turnaround" },
  { value: "1 ID", label: "Unified patient record" },
];

export function HeroSection() {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-5 pt-14 pb-16 sm:px-8 sm:pt-20 sm:pb-24 lg:px-10 lg:pt-24 lg:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left editorial copy */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
              Multi-branch healthcare &amp; diagnostics
            </p>

            <h1 className="mt-5 max-w-2xl text-[40px] leading-[1.04] font-medium tracking-[-0.04em] text-foreground sm:text-5xl lg:text-[64px]">
              Quality care, without the waiting-room guesswork.
            </h1>

            <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-muted-foreground sm:text-[17.5px]">
              Book conflict-free doctor appointments, follow your live serial
              before you leave home, and access verified diagnostic reports
              from any MediFlow branch with a single patient ID.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link
                href="/appointments/book"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span>Book a visit</span>
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="/queue"
                className="border-b border-border pb-1 text-sm font-medium text-foreground transition-colors duration-200 hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                Check live queue
              </Link>
            </div>

            <dl className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-border pt-7">
              {QUICK_FACTS.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-xl font-medium tracking-[-0.025em] tabular-nums text-foreground sm:text-2xl">
                    {fact.value}
                  </dt>
                  <dd className="mt-1 text-[12.5px] leading-snug text-muted-foreground">
                    {fact.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right calm visit & queue preview */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
                <div>
                  <p className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
                    Dhanmondi · Cardiology
                  </p>
                  <p className="mt-1 text-[15px] font-medium text-foreground">
                    Morning consultation queue
                  </p>
                </div>
                <span className="shrink-0 text-[12px] font-medium text-primary">
                  Sample view
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6 py-7">
                <div>
                  <p className="text-[12.5px] text-muted-foreground">
                    Now serving
                  </p>
                  <p className="mt-1.5 text-5xl leading-none font-medium tracking-[-0.04em] tabular-nums text-foreground sm:text-[56px]">
                    14
                  </p>
                </div>
                <div className="border-l border-border pl-6">
                  <p className="text-[12.5px] text-muted-foreground">
                    Your serial
                  </p>
                  <p className="mt-1.5 text-5xl leading-none font-medium tracking-[-0.04em] tabular-nums text-primary sm:text-[56px]">
                    17
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-accent px-4 py-3 text-[13.5px]">
                <span className="text-accent-foreground">
                  Estimated wait time
                </span>
                <span className="font-medium tabular-nums text-primary">
                  ~18 minutes
                </span>
              </div>

              <dl className="mt-6 divide-y divide-border border-t border-border">
                {QUEUE_ROWS.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 py-3.5 text-[13.5px]"
                  >
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="text-right font-medium text-foreground">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <Link
                href="/queue"
                className="group mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-primary transition-colors hover:text-brand-hover"
              >
                <span>Open live queue tracker</span>
                <ArrowRight
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
