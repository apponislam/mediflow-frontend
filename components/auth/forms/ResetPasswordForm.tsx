"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AuthCardHeader } from "../AuthCardHeader";
import { PasswordInput } from "../PasswordInput";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { FormAlert } from "../FormAlert";
import { validateConfirmPassword, validatePassword } from "../validation";

type FieldErrors = {
  password?: string | null;
  confirmPassword?: string | null;
};

export function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const nextErrors: FieldErrors = {
      password: validatePassword(password, 8),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    };
    setErrors(nextErrors);

    if (nextErrors.password || nextErrors.confirmPassword) {
      return;
    }

    setSubmitting(true);
    try {
      // TODO: Connect to backend POST /api/auth/reset-password endpoint
      await new Promise((resolve) => setTimeout(resolve, 650));
      setCompleted(true);
    } catch {
      setFormError("Unable to update your password right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (completed) {
    return (
      <div>
        <AuthCardHeader
          eyebrow="Password updated"
          title="You're all set"
          description="Your new password has been saved. You can now sign in to your MediFlow account."
        />

        <FormAlert variant="success" className="mb-6">
          Password reset complete. Sign in with your updated credentials to
          continue.
        </FormAlert>

        <Link
          href="/auth/login"
          className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-[14px] font-medium text-primary-foreground transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span>Continue to sign in</span>
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    );
  }

  return (
    <div>
      <AuthCardHeader
        eyebrow="Account recovery"
        title="Set a new password"
        description="Choose a strong password with at least 8 characters to keep your records secure."
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && <FormAlert variant="error">{formError}</FormAlert>}

        <PasswordInput
          id="reset-password"
          name="password"
          label="New password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          showStrength
          value={password}
          error={errors.password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (errors.password) {
              setErrors((prev) => ({ ...prev, password: null }));
            }
          }}
        />

        <PasswordInput
          id="reset-confirm-password"
          name="confirmPassword"
          label="Confirm new password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          value={confirmPassword}
          error={errors.confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            if (errors.confirmPassword) {
              setErrors((prev) => ({ ...prev, confirmPassword: null }));
            }
          }}
        />

        <AuthSubmitButton loading={submitting} loadingText="Updating password...">
          Reset password
        </AuthSubmitButton>
      </form>
    </div>
  );
}
