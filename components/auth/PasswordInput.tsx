"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "cn";
import { FormField, type FormFieldProps } from "./FormField";
import { getPasswordStrength } from "./validation";

type PasswordInputProps = Omit<FormFieldProps, "type" | "endAdornment"> & {
  showStrength?: boolean;
};

const BAR_COLORS: Record<number, string> = {
  1: "bg-destructive",
  2: "bg-warning",
  3: "bg-info",
  4: "bg-success",
};

export function PasswordInput({
  showStrength = false,
  value,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const strength = showStrength
    ? getPasswordStrength(typeof value === "string" ? value : "")
    : null;

  return (
    <div className="space-y-2">
      <FormField
        {...props}
        value={value}
        type={visible ? "text" : "password"}
        endAdornment={
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            title={visible ? "Hide password" : "Show password"}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {visible ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        }
      />

      {strength && strength.score > 0 && (
        <div className="space-y-1.5" aria-live="polite">
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((level) => (
              <span
                key={level}
                className={cn(
                  "h-1 rounded-full transition-colors duration-200",
                  level <= strength.score
                    ? BAR_COLORS[strength.score]
                    : "bg-border"
                )}
              />
            ))}
          </div>
          <p className="text-[12px] text-muted-foreground">
            Password strength:{" "}
            <span className="font-medium text-foreground">{strength.label}</span>
          </p>
        </div>
      )}
    </div>
  );
}
