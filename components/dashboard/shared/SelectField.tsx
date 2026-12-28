import type { SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "cn";

type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> & {
    id: string;
    label: string;
    error?: string | null;
};

export function SelectField({ id, label, error, className, children, ...props }: SelectFieldProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-[13.5px] font-medium text-foreground">
                {label}
            </label>
            <select
                id={id}
                className={cn(
                    "h-11 w-full cursor-pointer rounded-lg border bg-card px-3 text-[14px] text-foreground transition-colors focus-visible:outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-60",
                    error
                        ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/15"
                        : "border-input hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-primary/15",
                    className
                )}
                {...props}
            >
                {children}
            </select>
            {error && (
                <p role="alert" className="text-[12.5px] text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}

type TextAreaFieldProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & {
    id: string;
    label: string;
    error?: string | null;
};

export function TextAreaField({ id, label, error, className, ...props }: TextAreaFieldProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-[13.5px] font-medium text-foreground">
                {label}
            </label>
            <textarea
                id={id}
                rows={3}
                className={cn(
                    "w-full rounded-lg border bg-card px-3.5 py-2.5 text-[14px] text-foreground placeholder:text-muted-foreground/70 transition-colors focus-visible:outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-60",
                    error
                        ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/15"
                        : "border-input hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-primary/15",
                    className
                )}
                {...props}
            />
            {error && (
                <p role="alert" className="text-[12.5px] text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}
