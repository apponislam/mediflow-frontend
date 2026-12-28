import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export type LegalSection = {
  id: string;
  heading: string;
  paragraphs: string[];
};

type LegalPageProps = {
  eyebrow: string;
  title: string;
  updatedAt: string;
  intro: string;
  sections: LegalSection[];
  relatedLink: {
    label: string;
    href: string;
  };
};

export function LegalPage({
  eyebrow,
  title,
  updatedAt,
  intro,
  sections,
  relatedLink,
}: LegalPageProps) {
  return (
    <article className="mx-auto w-full max-w-4xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
      <Link
        href="/"
        className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft
          className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
        <span>Back to home</span>
      </Link>

      <header className="mt-8 border-b border-border pb-10">
        <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-3 text-3xl leading-[1.1] font-medium tracking-[-0.035em] text-foreground sm:text-4xl lg:text-[44px]">
          {title}
        </h1>
        <p className="mt-3 text-[13.5px] tabular-nums text-muted-foreground">
          Last updated: {updatedAt}
        </p>
        <p className="mt-6 max-w-2xl text-[15.5px] leading-relaxed text-muted-foreground">
          {intro}
        </p>
      </header>

      <div className="divide-y divide-border">
        {sections.map((section, index) => (
          <section key={section.id} id={section.id} className="py-8 sm:py-10">
            <h2 className="text-lg font-medium tracking-[-0.015em] text-foreground sm:text-xl">
              <span className="mr-2.5 tabular-nums text-muted-foreground">
                {index + 1}.
              </span>
              {section.heading}
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-muted-foreground">
              {section.paragraphs.map((text, paragraphIndex) => (
                <p key={paragraphIndex}>{text}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8 text-[13.5px] text-muted-foreground">
        <p>
          Questions? Email{" "}
          <a
            href="mailto:mediflow@apponislam.com"
            className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            mediflow@apponislam.com
          </a>
        </p>
        <Link
          href={relatedLink.href}
          className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-brand-hover"
        >
          {relatedLink.label}
        </Link>
      </div>
    </article>
  );
}
