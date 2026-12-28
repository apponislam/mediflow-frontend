"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAppDispatch } from "@/redux/hooks";
import {
  useRegisterMutation,
  useResendVerificationEmailMutation,
} from "@/redux/features/auth/authApi";
import { setUser, type TUser } from "@/redux/features/auth/authSlice";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { AuthCardHeader } from "../AuthCardHeader";
import { FormField } from "../FormField";
import { PasswordInput } from "../PasswordInput";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { FormAlert } from "../FormAlert";
import {
  PHONE_REGEX,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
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
  const dispatch = useAppDispatch();
  const [register, { isLoading }] = useRegisterMutation();
  const [resendVerification, { isLoading: isResending }] =
    useResendVerificationEmailMutation();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [createdUser, setCreatedUser] = useState<TUser | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const clearError = (field: keyof FieldErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedPhone = phone.trim();
    const phoneError =
      trimmedPhone && !PHONE_REGEX.test(trimmedPhone)
        ? "Enter a valid phone number."
        : null;

    const nextErrors: FieldErrors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      phone: phoneError,
      password: validatePassword(password, 8),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
      terms: acceptedTerms ? null : "Please accept the terms to continue.",
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    try {
      const response = await register({
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        ...(trimmedPhone ? { phone: trimmedPhone } : {}),
      }).unwrap();

      dispatch(
        setUser({
          user: response.data.user,
          token: response.data.accessToken,
        })
      );
      setCreatedUser(response.data.user);
    } catch (error) {
      const parsed = parseApiError(
        error,
        "Unable to create your account right now. Please try again."
      );
      setFormError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setErrors((prev) => ({
          ...prev,
          ...(parsed.fieldErrors.name && { fullName: parsed.fieldErrors.name }),
          ...(parsed.fieldErrors.email && { email: parsed.fieldErrors.email }),
          ...(parsed.fieldErrors.phone && { phone: parsed.fieldErrors.phone }),
          ...(parsed.fieldErrors.password && {
            password: parsed.fieldErrors.password,
          }),
        }));
      }
    }
  };

  const handleResendVerification = async () => {
    if (!createdUser) return;
    setResendMessage(null);
    setFormError(null);
    try {
      const response = await resendVerification({
        email: createdUser.email,
      }).unwrap();
      setResendMessage(response.message || "Verification email sent.");
    } catch (error) {
      const parsed = parseApiError(
        error,
        "Could not resend the verification email. Please try again."
      );
      setFormError(parsed.message);
    }
  };

  if (createdUser) {
    return (
      <div>
        <AuthCardHeader
          eyebrow="Account created"
          title="Welcome to MediFlow"
          description={`We sent a verification link to ${createdUser.email}. Your unified patient profile is ready to use across every branch.`}
        />

        {createdUser.patient?.patientCode && (
          <div className="mb-6 rounded-xl border border-border bg-card px-4 py-4">
            <p className="text-xs font-medium tracking-[0.06em] text-muted-foreground uppercase">
              Your patient ID
            </p>
            <p className="mt-1 font-mono text-xl font-semibold tracking-tight text-foreground tabular-nums">
              {createdUser.patient.patientCode}
            </p>
          </div>
        )}

        {formError && (
          <FormAlert variant="error" className="mb-5">
            {formError}
          </FormAlert>
        )}
        {resendMessage && (
          <FormAlert variant="success" className="mb-5">
            {resendMessage}
          </FormAlert>
        )}

        <div className="space-y-3">
          <Link
            href="/"
            className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-[14px] font-medium text-primary-foreground transition-colors duration-200 hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span>Continue to MediFlow</span>
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>

          <button
            type="button"
            onClick={() => void handleResendVerification()}
            disabled={isResending}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full border border-border bg-background px-6 text-[13.5px] font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isResending ? "Sending..." : "Resend verification email"}
          </button>
        </div>
      </div>
    );
  }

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
          placeholder="Enter your full name"
          value={fullName}
          error={errors.fullName}
          onChange={(event) => {
            setFullName(event.target.value);
            clearError("fullName");
          }}
        />

        <FormField
          id="register-email"
          name="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="Enter your email address"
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
          label="Phone number (optional)"
          type="tel"
          autoComplete="tel"
          placeholder="e.g. +880 1XXX-XXXXXX"
          value={phone}
          error={errors.phone}
          onChange={(event) => {
            setPhone(event.target.value);
            clearError("phone");
          }}
        />

        <PasswordInput
          id="register-password"
          name="password"
          label="Password"
          autoComplete="new-password"
          placeholder="Create a password (min. 8 characters)"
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
          placeholder="Confirm your password"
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
            loading={isLoading}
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
