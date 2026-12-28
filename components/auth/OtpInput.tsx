"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "cn";

type OtpInputProps = {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (code: string) => void;
  disabled?: boolean;
  error?: string | null;
  autoFocus?: boolean;
  label?: string;
};

function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  disabled = false,
  error,
  autoFocus = true,
  label = "Verification code",
}: OtpInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, index) => value[index] ?? "");

  const focusBox = (index: number) => {
    const clamped = Math.max(0, Math.min(length - 1, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  };

  const emit = (nextDigits: string[]) => {
    const nextValue = nextDigits.join("").slice(0, length);
    onChange(nextValue);
    if (nextValue.length === length && !nextDigits.includes("")) {
      onComplete?.(nextValue);
    }
  };

  const applyDigitsFromIndex = (startIndex: number, raw: string) => {
    const cleaned = digitsOnly(raw);
    if (!cleaned) return;

    const nextDigits = [...digits];
    // If user pastes a full code (e.g. 6 digits), always fill from the first box
    const targetStart = cleaned.length >= length ? 0 : startIndex;
    const slice = cleaned.slice(0, length - targetStart);

    for (let i = 0; i < slice.length; i += 1) {
      nextDigits[targetStart + i] = slice[i];
    }

    emit(nextDigits);

    const nextFocusIndex = Math.min(length - 1, targetStart + slice.length);
    const allFilled = nextDigits.every(Boolean);
    focusBox(allFilled ? length - 1 : nextFocusIndex);
  };

  const handleChange = (index: number, raw: string) => {
    const cleaned = digitsOnly(raw);

    if (!cleaned) {
      const nextDigits = [...digits];
      nextDigits[index] = "";
      emit(nextDigits);
      return;
    }

    // Handles mobile autofill / multi-character input into a single box
    if (cleaned.length > 1) {
      applyDigitsFromIndex(index, cleaned);
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = cleaned;
    emit(nextDigits);

    if (index < length - 1) {
      focusBox(index + 1);
    }
  };

  const handlePaste = (
    index: number,
    event: ClipboardEvent<HTMLInputElement>
  ) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text");
    applyDigitsFromIndex(index, pasted);
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const nextDigits = [...digits];
      if (nextDigits[index]) {
        nextDigits[index] = "";
        emit(nextDigits);
      } else if (index > 0) {
        nextDigits[index - 1] = "";
        emit(nextDigits);
        focusBox(index - 1);
      }
      return;
    }

    if (event.key === "Delete") {
      event.preventDefault();
      const nextDigits = [...digits];
      nextDigits[index] = "";
      emit(nextDigits);
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (index > 0) focusBox(index - 1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      if (index < length - 1) focusBox(index + 1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      focusBox(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      focusBox(length - 1);
    }
  };

  return (
    <div className="space-y-2.5">
      <div
        role="group"
        aria-label={label}
        aria-describedby={error ? "otp-input-error" : undefined}
        className="grid grid-cols-6 gap-2 sm:gap-3"
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(node) => {
              inputRefs.current[index] = node;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            pattern="\d*"
            maxLength={length}
            value={digit}
            autoFocus={autoFocus && index === 0}
            disabled={disabled}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={error ? true : undefined}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => handleChange(index, event.target.value)}
            onPaste={(event) => handlePaste(index, event)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            className={cn(
              "h-13 w-full rounded-xl border bg-card text-center text-xl font-semibold tabular-nums text-foreground transition-[border-color,box-shadow,background-color] duration-150 focus-visible:outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-60 sm:h-14 sm:text-2xl",
              error
                ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/15"
                : digit
                  ? "border-primary/60 bg-accent/35 focus-visible:border-primary focus-visible:ring-primary/15"
                  : "border-input hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-primary/15"
            )}
          />
        ))}
      </div>

      {error && (
        <p
          id="otp-input-error"
          role="alert"
          className="text-[12.5px] text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
