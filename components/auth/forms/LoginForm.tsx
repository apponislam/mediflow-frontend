"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AuthCardHeader } from "../AuthCardHeader";
import { FormField } from "../FormField";
import { PasswordInput } from "../PasswordInput";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { FormAlert } from "../FormAlert";
import { validateEmailOrPhone, validatePassword } from "../validation";

type FieldErrors = {
  identifier?: string | null;
  password?: string | null;
};

export function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setStatusMessage(null);

    const nextErrors: FieldErrors = {
      identifier: validateEmailOrPhone(identifier),
      password: validatePassword(password, 6),
    };
    setErrors(nextErrors);

    if (nextErrors.identifier || nextErrors.password) {
      return;
    }

    setSubmitting(true);
    try {
      // TODO: Connect to backend POST /api/auth/login endpoint
      await new Promise((resolve) => setTimeout(resolve, 650));
      setStatusMessage(
        "Form validated successfully. Connect your login API to complete sign in."
      );
    } catch {
      setFormError("Unable to sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <AuthCardHeader
        eyebrow="Patient & staff portal"
        title="Sign in to MediFlow"
        description="Access your appointments, live serial updates, and diagnostic reports."
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && <FormAlert variant="error">{formError}</FormAlert>}
        {statusMessage && <FormAlert variant="success">{statusMessage}</FormAlert>}

        <FormField
          id="login-identifier"
          name="identifier"
          label="Email or phone number"
          type="text"
          autoComplete="username"
          placeholder="you@example.com or +880 17..."
          value={identifier}
          error={errors.identifier}
          onChange={(event) => {
            setIdentifier(event.target.value);
            if (errors.identifier) {
              setErrors((prev) => ({ ...prev, identifier: null }));
            }
          }}
        />

        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          error={errors.password}
          labelAction={
            <Link
              href="/auth/forgot-password"
              className="text-[13px] font-medium text-primary transition-colors hover:text-brand-hover"
            >
              Forgot password?
            </Link>
          }
          onChange={(event) => {
            setPassword(event.target.value);
            if (errors.password) {
              setErrors((prev) => ({ ...prev, password: null }));
            }
          }}
        />

        <AuthSubmitButton loading={submitting} loadingText="Signing in...">
          Sign in
        </AuthSubmitButton>
      </form>

      <p className="mt-8 border-t border-border pt-6 text-center text-[13.5px] text-muted-foreground">
        New to MediFlow?{" "}
        <Link
          href="/auth/register"
          className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
