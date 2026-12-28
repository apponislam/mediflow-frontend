"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuthCardHeader } from "../AuthCardHeader";
import { OtpInput } from "../OtpInput";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { FormAlert } from "../FormAlert";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 45;

export function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const destination = searchParams.get("email") || "your email address";
  const purpose = searchParams.get("purpose");

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const verifyCode = async (otpCode: string) => {
    setInfoMessage(null);

    if (otpCode.length !== OTP_LENGTH) {
      setError(`Enter all ${OTP_LENGTH} digits from your verification code.`);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      // TODO: Connect to backend POST /api/auth/verify-otp endpoint
      await new Promise((resolve) => setTimeout(resolve, 650));

      if (purpose === "reset") {
        router.push("/auth/reset-password");
      } else {
        setInfoMessage(
          `Code ${otpCode} validated. Connect your verification API to activate the account.`
        );
      }
    } catch {
      setError("Invalid or expired code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void verifyCode(code);
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setError(null);
    setInfoMessage(null);
    setResending(true);

    try {
      // TODO: Connect to backend POST /api/auth/resend-otp endpoint
      await new Promise((resolve) => setTimeout(resolve, 500));
      setCode("");
      setCooldown(RESEND_SECONDS);
      setInfoMessage("A new 6-digit verification code has been sent.");
    } catch {
      setError("Could not resend the code right now. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div>
      <AuthCardHeader
        eyebrow="Security check"
        title="Enter verification code"
        description={`We sent a 6-digit code to ${destination}. You can paste the full code into any box.`}
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {infoMessage && <FormAlert variant="success">{infoMessage}</FormAlert>}

        <OtpInput
          length={OTP_LENGTH}
          value={code}
          error={error}
          disabled={submitting}
          onChange={(next) => {
            setCode(next);
            if (error) setError(null);
          }}
        />

        <AuthSubmitButton
          loading={submitting}
          loadingText="Verifying..."
          disabled={code.length < OTP_LENGTH}
        >
          Verify code
        </AuthSubmitButton>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[13.5px]">
        <span className="text-muted-foreground">Didn&apos;t receive a code?</span>
        {cooldown > 0 ? (
          <span className="font-medium tabular-nums text-muted-foreground">
            Resend in {cooldown}s
          </span>
        ) : (
          <button
            type="button"
            onClick={() => void handleResend()}
            disabled={resending}
            className="cursor-pointer font-medium text-primary underline underline-offset-4 transition-colors hover:text-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {resending ? "Sending..." : "Resend code"}
          </button>
        )}
      </div>

      <div className="mt-8 border-t border-border pt-6 text-center">
        <Link
          href={purpose === "reset" ? "/auth/forgot-password" : "/auth/login"}
          className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft
            className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>
            {purpose === "reset" ? "Change email or phone" : "Back to sign in"}
          </span>
        </Link>
      </div>
    </div>
  );
}
