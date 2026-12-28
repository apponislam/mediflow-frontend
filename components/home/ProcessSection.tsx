import Link from "next/link";
import { ArrowRight } from "lucide-react";

const STEPS = [
  {
    step: "Step 01",
    title: "Create your profile",
    description:
      "Register once to receive your unique MediFlow patient ID for all future visits.",
  },
  {
    step: "Step 02",
    title: "Book & track in real time",
    description:
      "Reserve an open consultation slot and follow live queue progress before arriving.",
  },
  {
    step: "Step 03",
    title: "Access verified reports",
    description:
      "Receive timely alerts when reports are approved and download them anytime.",
  },
];

export function ProcessSection() {
  return (
    <section className="bg-secondary/60">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
              How it works
            </p>
            <h2 className="mt-3 text-3xl leading-[1.1] font-medium tracking-[-0.035em] text-foreground sm:text-4xl">
              From booking to report, everything stays connected.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/auth/register"
              className="group inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors duration-200 hover:bg-brand-hover"
            >
              <span>Create account</span>
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/auth/login"
              className="border-b border-border pb-1 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              Sign in
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-8 border-t border-border pt-10 md:grid-cols-3 md:gap-10">
          {STEPS.map((item) => (
            <div key={item.step} className="space-y-2.5">
              <p className="text-xs font-medium tabular-nums tracking-[0.06em] text-muted-foreground uppercase">
                {item.step}
              </p>
              <h3 className="text-lg font-medium tracking-[-0.015em] text-foreground">
                {item.title}
              </h3>
              <p className="text-[14.5px] leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
