const PILLARS = [
  {
    index: "01",
    title: "One slot, one patient",
    description:
      "Real-time availability prevents double-booking across every doctor schedule. Emergency changes trigger timely notifications so you never travel for an unavailable slot.",
  },
  {
    index: "02",
    title: "Live queue clarity",
    description:
      "See the current serial number, patients ahead of you, and estimated wait time from your phone instead of standing at reception during busy hours.",
  },
  {
    index: "03",
    title: "Verified digital reports",
    description:
      "Samples are tracked from collection through authorized review and approval. Download current and historical reports securely without returning in person.",
  },
];

export function PillarsSection() {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
            Why MediFlow
          </p>
          <h2 className="mt-3 text-3xl leading-[1.1] font-medium tracking-[-0.035em] text-foreground sm:text-4xl">
            Built around the everyday friction of clinic visits.
          </h2>
        </div>

        <div className="mt-12 grid gap-10 border-t border-border pt-10 md:grid-cols-3 md:gap-12">
          {PILLARS.map((pillar) => (
            <div key={pillar.index} className="space-y-3">
              <p className="text-xs font-medium tabular-nums tracking-[0.08em] text-primary">
                {pillar.index}
              </p>
              <h3 className="text-xl font-medium tracking-[-0.02em] text-foreground">
                {pillar.title}
              </h3>
              <p className="text-[14.5px] leading-relaxed text-muted-foreground">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
