import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const BRANCHES = [
  {
    name: "Dhanmondi Flagship",
    address: "House 24, Road 7, Dhanmondi",
    hours: "24/7 emergency & lab",
  },
  {
    name: "Banani Center",
    address: "Plot 12, Road 11, Banani",
    hours: "Daily, 7:00 AM – 10:00 PM",
  },
  {
    name: "Uttara Branch",
    address: "Sector 7, Jasimuddin Avenue",
    hours: "Daily, 7:30 AM – 10:00 PM",
  },
  {
    name: "Mirpur Diagnostics",
    address: "Block C, Mirpur 10",
    hours: "Daily, 7:00 AM – 9:30 PM",
  },
];

export function BranchesSection() {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
              Locations
            </p>
            <h2 className="mt-3 text-3xl leading-[1.1] font-medium tracking-[-0.035em] text-foreground sm:text-4xl">
              One patient ID across four branches.
            </h2>
          </div>

          <Link
            href="/branches"
            className="group inline-flex w-fit items-center gap-1.5 border-b border-border pb-1 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <span>All branch details</span>
            <ArrowUpRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <ul className="mt-12 divide-y divide-border border-y border-border">
          {BRANCHES.map((branch) => (
            <li key={branch.name}>
              <Link
                href="/branches"
                className="group grid items-center gap-2 py-6 transition-colors sm:grid-cols-12 sm:gap-6"
              >
                <span className="text-lg font-medium tracking-[-0.02em] text-foreground transition-colors group-hover:text-primary sm:col-span-4">
                  {branch.name}
                </span>
                <span className="text-[14.5px] text-muted-foreground sm:col-span-4">
                  {branch.address}
                </span>
                <span className="flex items-center justify-between gap-4 text-[13.5px] tabular-nums text-muted-foreground sm:col-span-4 sm:justify-end">
                  <span>{branch.hours}</span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted-foreground/60 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
