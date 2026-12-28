import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const QUICK_LINKS = [
  {
    title: "Doctors",
    description: "Browse specialists and available consultation slots.",
    href: "/doctors",
  },
  {
    title: "Diagnostics",
    description: "View lab tests, imaging services, and turnaround times.",
    href: "/diagnostics",
  },
  {
    title: "Live queue",
    description: "Check current serial progress across our branches.",
    href: "/queue",
  },
  {
    title: "Lab reports",
    description: "Access and download verified diagnostic reports.",
    href: "/reports",
  },
];

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />

      <main className="flex flex-1 flex-col justify-center">
        <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
          <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase tabular-nums">
                Error 404
              </p>
              <h1 className="mt-4 max-w-xl text-4xl leading-[1.06] font-medium tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[56px]">
                We couldn&apos;t find that page.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-[17px]">
                The link may be outdated or the page may have moved. Head back
                home or go straight to one of our main services below.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-6">
                <Link
                  href="/"
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <ArrowLeft
                    className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span>Back to home</span>
                </Link>

                <Link
                  href="/appointments/book"
                  className="border-b border-border pb-1 text-sm font-medium text-foreground transition-colors duration-200 hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  Book a visit
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 lg:text-right" aria-hidden="true">
              <p className="text-7xl leading-none font-medium tracking-[-0.06em] tabular-nums text-primary/15 select-none sm:text-8xl lg:text-[156px]">
                404
              </p>
            </div>
          </div>

          <nav
            aria-label="Helpful links"
            className="mt-16 grid gap-x-8 gap-y-6 border-t border-border pt-10 sm:mt-20 sm:grid-cols-2 lg:grid-cols-4"
          >
            {QUICK_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group block border-b border-transparent pb-4 transition-colors duration-200 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[15px] font-medium tracking-[-0.01em] text-foreground transition-colors duration-200 group-hover:text-primary">
                    {item.title}
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted-foreground/70 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </Link>
            ))}
          </nav>
        </div>
      </main>

      <Footer />
    </div>
  );
}
