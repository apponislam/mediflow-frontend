"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthCardHeader } from "../AuthCardHeader";
import { FormField } from "../FormField";
import { PasswordInput } from "../PasswordInput";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { FormAlert } from "../FormAlert";
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from "../validation";

type FieldErrors = {
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  password?: string | null;
  confirmPassword?: string | null;
  terms?: string | null;
};

export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const clearError = (field: keyof FieldErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const nextErrors: FieldErrors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      phone: validatePhone(phone),
      password: validatePassword(password, 8),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
      terms: acceptedTerms ? null : "Please accept the terms to continue.",
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setSubmitting(true);
    try {
      // TODO: Connect to backend POST /api/auth/register endpoint
      await new Promise((resolve) => setTimeout(resolve, 650));
      router.push(
        `/auth/verify-otp?email=${encodeURIComponent(email.trim())}`
      );
    } catch {
      setFormError("Unable to create your account right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <AuthCardHeader
        eyebrow="Patient registration"
        title="Create your account"
        description="One profile keeps your consultations and lab reports unified across every branch."
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <FormAlert variant="error">{formError}</FormAlert>}

        <FormField
          id="register-name"
          name="fullName"
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="e.g. Ayesha Rahman"
          value={fullName}
          error={errors.fullName}
          onChange={(event) => {
            setFullName(event.target.value);
            clearError("fullName");
          }}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="register-email"
            name="email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            error={errors.email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearError("email");
            }}
          />

          <FormField
            id="register-phone"
            name="phone"
            label="Phone number"
            type="tel"
            autoComplete="tel"
            placeholder="+8801722779803"
            value={phone}
            error={errors.phone}
            onChange={(event) => {
              setPhone(event.target.value);
              clearError("phone");
            }}
          />
        </div>

        <PasswordInput
          id="register-password"
          name="password"
          label="Password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          showStrength
          value={password}
          error={errors.password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError("password");
          }}
        />

        <PasswordInput
          id="register-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          error={errors.confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            clearError("confirmPassword");
          }}
        />

        <div className="space-y-1 pt-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-muted-foreground select-none">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) => {
                setAcceptedTerms(event.target.checked);
                clearError("terms");
              }}
              className="mt-0.5 size-4 shrink-0 rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
            <span>
              I agree to the{" "}
              <Link
                href="/terms"
                className="font-medium text-foreground underline underline-offset-2 hover:text-primary"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-medium text-foreground underline underline-offset-2 hover:text-primary"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.terms && (
            <p role="alert" className="text-[12.5px] text-destructive">
              {errors.terms}
            </p>
          )}
        </div>

        <div className="pt-2">
          <AuthSubmitButton
            loading={submitting}
            loadingText="Creating account..."
          >
            Create account
          </AuthSubmitButton>
        </div>
      </form>

      <p className="mt-8 border-t border-border pt-6 text-center text-[13.5px] text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
