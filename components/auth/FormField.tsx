import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "cn";

export type FormFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id"
> & {
  id: string;
  label: string;
  error?: string | null;
  hint?: string;
  labelAction?: ReactNode;
  endAdornment?: ReactNode;
};

export function FormField({
  id,
  label,
  error,
  hint,
  labelAction,
  endAdornment,
  className,
  ...props
}: FormFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="text-[13.5px] font-medium text-foreground"
        >
          {label}
        </label>
        {labelAction}
      </div>

      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cn(
            "h-11 w-full rounded-lg border bg-card px-3.5 text-[14.5px] text-foreground placeholder:text-muted-foreground/70 transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-60",
            error
              ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/15"
              : "border-input hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-primary/15",
            endAdornment ? "pr-11" : "",
            className
          )}
          {...props}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 right-1.5 flex items-center">
            {endAdornment}
          </div>
        )}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-[12.5px] text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-[12.5px] text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
