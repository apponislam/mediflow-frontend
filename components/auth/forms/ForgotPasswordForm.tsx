"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useForgotPasswordMutation } from "@/redux/features/auth/authApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { AuthCardHeader } from "../AuthCardHeader";
import { FormField } from "../FormField";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { FormAlert } from "../FormAlert";
import { validateEmail } from "../validation";

export function ForgotPasswordForm() {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const validationError = validateEmail(email);
    setError(validationError);
    if (validationError) return;

    try {
      const response = await forgotPassword({
        email: email.trim().toLowerCase(),
      }).unwrap();
      setSuccessMessage(
        response.message ||
          "If an account exists with that email, a password reset link has been sent."
      );
    } catch (err) {
      const parsed = parseApiError(
        err,
        "Unable to send a reset link right now. Please try again."
      );
      setFormError(parsed.message);
      if (parsed.fieldErrors.email) {
        setError(parsed.fieldErrors.email);
      }
    }
  };

  return (
    <div>
      <AuthCardHeader
        eyebrow="Account recovery"
        title="Forgot your password?"
        description="Enter your registered email address and we'll send you a secure password reset link."
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && <FormAlert variant="error">{formError}</FormAlert>}
        {successMessage && (
          <FormAlert variant="success">{successMessage}</FormAlert>
        )}

        <FormField
          id="forgot-email"
          name="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="Enter your registered email"
          value={email}
          error={error}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError(null);
          }}
        />

        <AuthSubmitButton loading={isLoading} loadingText="Sending link...">
          {successMessage ? "Send another link" : "Send reset link"}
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
