"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuthCardHeader } from "../AuthCardHeader";
import { FormField } from "../FormField";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { FormAlert } from "../FormAlert";
import { validateEmailOrPhone } from "../validation";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validationError = validateEmailOrPhone(identifier);
    setError(validationError);
    if (validationError) return;

    setSubmitting(true);
    try {
      // TODO: Connect to backend POST /api/auth/forgot-password endpoint
      await new Promise((resolve) => setTimeout(resolve, 650));
      router.push(
        `/auth/verify-otp?purpose=reset&email=${encodeURIComponent(
          identifier.trim()
        )}`
      );
    } catch {
      setFormError(
        "Unable to send a verification code right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <AuthCardHeader
        eyebrow="Account recovery"
        title="Forgot your password?"
        description="Enter your registered email or phone number and we'll send a 6-digit verification code."
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && <FormAlert variant="error">{formError}</FormAlert>}

        <FormField
          id="forgot-identifier"
          name="identifier"
          label="Email or phone number"
          type="text"
          autoComplete="username"
          placeholder="you@example.com or +880 17..."
          value={identifier}
          error={error}
          onChange={(event) => {
            setIdentifier(event.target.value);
            if (error) setError(null);
          }}
        />

        <AuthSubmitButton loading={submitting} loadingText="Sending code...">
          Send verification code
        </AuthSubmitButton>
      </form>

      <div className="mt-8 border-t border-border pt-6 text-center">
        <Link
          href="/auth/login"
          className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft
            className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Back to sign in</span>
        </Link>
      </div>
    </div>
  );
}
