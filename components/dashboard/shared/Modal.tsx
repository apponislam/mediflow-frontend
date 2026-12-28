"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

type ModalProps = {
    open: boolean;
    title: string;
    description?: string;
    onClose: () => void;
    children: ReactNode;
    maxWidthClass?: string;
};

export function Modal({
    open,
    title,
    description,
    onClose,
    children,
    maxWidthClass = "max-w-lg",
}: ModalProps) {
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={title}
        >
            <div
                onClick={onClose}
                aria-hidden="true"
                className="absolute inset-0 bg-foreground/30 backdrop-blur-[2px]"
            />

            <div
                className={`relative z-10 flex max-h-[90vh] w-full ${maxWidthClass} flex-col rounded-2xl border border-border bg-card shadow-xl`}
            >
                <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
                    <div className="min-w-0">
                        <h2 className="text-[17px] font-medium tracking-[-0.02em] text-foreground">
                            {title}
                        </h2>
                        {description && (
                            <p className="mt-0.5 text-[13px] text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        <X className="size-4" aria-hidden="true" />
                    </button>
                </div>

                <div className="overflow-y-auto px-6 py-5">{children}</div>
            </div>
        </div>
    );
}
