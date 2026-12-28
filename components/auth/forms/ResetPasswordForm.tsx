"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useResetPasswordMutation } from "@/redux/features/auth/authApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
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
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  if (!token) {
    return (
      <div>
        <AuthCardHeader
          eyebrow="Account recovery"
          title="Reset link missing"
          description="This password reset link is incomplete or invalid. Request a fresh link to continue."
        />

        <Link
          href="/auth/forgot-password"
          className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-[14px] font-medium text-primary-foreground transition-colors duration-200 hover:bg-brand-hover"
        >
          <span>Request a new reset link</span>
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    );
  }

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

    try {
      await resetPassword({ token, newPassword: password }).unwrap();
      setCompleted(true);
    } catch (error) {
      const parsed = parseApiError(
        error,
        "Unable to update your password right now. Please try again."
      );
      setFormError(parsed.message);
      if (parsed.fieldErrors.newPassword) {
        setErrors((prev) => ({
          ...prev,
          password: parsed.fieldErrors.newPassword,
        }));
      }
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
          placeholder="Create a new password (min. 8 characters)"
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
          placeholder="Confirm your new password"
          value={confirmPassword}
          error={errors.confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            if (errors.confirmPassword) {
              setErrors((prev) => ({ ...prev, confirmPassword: null }));
            }
          }}
        />

        <AuthSubmitButton loading={isLoading} loadingText="Updating password...">
          Reset password
        </AuthSubmitButton>
      </form>
    </div>
  );
}
