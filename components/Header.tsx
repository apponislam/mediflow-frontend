"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { cn } from "cn";

const NAV_ITEMS = [
  { label: "Doctors", href: "/doctors" },
  { label: "Diagnostics", href: "/diagnostics" },
  { label: "Queue", href: "/queue" },
  { label: "Branches", href: "/branches" },
  { label: "Reports", href: "/reports" },
] as const;

function isRouteActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function BrandMark() {
  return (
    <span
      className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 ease-out group-hover:scale-95"
      aria-hidden="true"
    >
      <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
        <path
          d="M8 2.75v10.5M2.75 8h10.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function DesktopNavList({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="Primary navigation"
      className="hidden items-center gap-7 lg:flex"
    >
      {NAV_ITEMS.map((item) => {
        const active = pathname ? isRouteActive(pathname, item.href) : false;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative py-1 text-[14px] font-medium tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background",
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left bg-primary transition-transform duration-300 ease-out",
                active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
              )}
            />
          </Link>
        );
      })}
    </nav>
  );
}

function DesktopNav() {
  const pathname = usePathname();
  return <DesktopNavList pathname={pathname} />;
}

function MobileNavList({
  pathname,
  onNavigate,
}: {
  pathname: string | null;
  onNavigate: () => void;
}) {
  return (
    <nav aria-label="Mobile navigation" className="flex flex-col">
      {NAV_ITEMS.map((item) => {
        const active = pathname ? isRouteActive(pathname, item.href) : false;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center justify-between border-b border-border/80 py-5 text-[28px] leading-none font-medium tracking-[-0.03em] transition-colors duration-200",
              active
                ? "text-primary"
                : "text-foreground hover:text-primary"
            )}
          >
            <span>{item.label}</span>
            <ArrowUpRight
              className={cn(
                "size-5 transition-all duration-200",
                active
                  ? "text-primary"
                  : "text-muted-foreground/50 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
              )}
              aria-hidden="true"
            />
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNav({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return <MobileNavList pathname={pathname} onNavigate={onNavigate} />;
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-[background-color,border-color,backdrop-filter] duration-300 ease-out",
          menuOpen
            ? "border-b border-border bg-background"
            : scrolled
              ? "border-b border-border/90 bg-background/90 backdrop-blur-md"
              : "border-b border-transparent bg-background/95"
        )}
      >
        <div
          className={cn(
            "mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 transition-[height] duration-300 ease-out sm:px-8 lg:px-10",
            scrolled ? "h-16" : "h-[76px]"
          )}
        >
          {/* Wordmark */}
          <Link
            href="/"
            onClick={closeMenu}
            className="group inline-flex shrink-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <BrandMark />
            <span className="text-[19px] font-semibold tracking-[-0.035em] text-foreground">
              mediflow
            </span>
          </Link>

          {/* Center desktop navigation */}
          <Suspense fallback={<DesktopNavList pathname={null} />}>
            <DesktopNav />
          </Suspense>

          {/* Right actions */}
          <div className="flex items-center gap-5">
            <Link
              href="/login"
              className="hidden text-[14px] font-medium tracking-[-0.01em] text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background lg:inline-flex"
            >
              Sign in
            </Link>

            <Link
              href="/appointments/book"
              className="hidden h-10 items-center justify-center rounded-full bg-primary px-5 text-[13.5px] font-medium tracking-[-0.01em] text-primary-foreground transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:inline-flex"
            >
              Book visit
            </Link>

            {/* Minimal two-line hamburger toggle */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-sheet"
              className="relative flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 lg:hidden"
            >
              <span className="sr-only">
                {menuOpen ? "Close menu" : "Open menu"}
              </span>
              <span className="relative h-3 w-5" aria-hidden="true">
                <span
                  className={cn(
                    "absolute inset-x-0 h-[1.5px] bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    menuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0.5"
                  )}
                />
                <span
                  className={cn(
                    "absolute inset-x-0 h-[1.5px] bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    menuOpen
                      ? "top-1/2 -translate-y-1/2 -rotate-45"
                      : "bottom-0.5"
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Editorial full-height mobile sheet (rendered outside header so backdrop-blur never clips fixed positioning) */}
      <div
        id="mobile-nav-sheet"
        aria-hidden={!menuOpen}
        className={cn(
          "fixed inset-0 z-40 flex flex-col bg-background transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden",
          menuOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-3 opacity-0"
        )}
      >
        <div className="flex flex-1 flex-col justify-between overflow-y-auto px-5 pt-24 pb-8 sm:px-8">
          <Suspense
            fallback={
              <MobileNavList pathname={null} onNavigate={closeMenu} />
            }
          >
            <MobileNav onNavigate={closeMenu} />
          </Suspense>

          <div className="mt-10 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/appointments/book"
                onClick={closeMenu}
                className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-brand-hover"
              >
                Book visit
              </Link>
              <Link
                href="/login"
                onClick={closeMenu}
                className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Sign in
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-xs text-muted-foreground">
              <a
                href="tel:+8801700000000"
                className="font-medium tabular-nums text-foreground transition-colors hover:text-primary"
              >
                +880 1700-000000
              </a>
              <span>Daily, 7:00 AM – 10:00 PM</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Header;
