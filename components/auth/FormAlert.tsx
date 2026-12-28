import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "cn";

type FormAlertProps = {
  variant?: "error" | "success" | "info";
  children: React.ReactNode;
  className?: string;
};

const STYLES = {
  error: "border-destructive/25 bg-destructive/5 text-destructive",
  success: "border-success/25 bg-success-soft text-success",
  info: "border-border bg-accent text-accent-foreground",
} as const;

const ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
} as const;

export function FormAlert({
  variant = "info",
  children,
  className,
}: FormAlertProps) {
  const Icon = ICONS[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-[13.5px] leading-snug",
        STYLES[variant],
        className
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
