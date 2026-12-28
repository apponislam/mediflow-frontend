type AuthCardHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
};

export function AuthCardHeader({
  eyebrow,
  title,
  description,
}: AuthCardHeaderProps) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <p className="mb-2.5 text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
          {eyebrow}
        </p>
      )}
      <h1 className="text-[28px] leading-[1.12] font-medium tracking-[-0.03em] text-foreground sm:text-[32px]">
        {title}
      </h1>
      <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
