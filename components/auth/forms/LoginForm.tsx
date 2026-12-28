"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useLoginMutation } from "@/redux/features/auth/authApi";
import {
  redirectPath as selectRedirectPath,
  setRedirectPath,
  setUser,
} from "@/redux/features/auth/authSlice";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { AuthCardHeader } from "../AuthCardHeader";
import { FormField } from "../FormField";
import { PasswordInput } from "../PasswordInput";
import { AuthSubmitButton } from "../AuthSubmitButton";
import { FormAlert } from "../FormAlert";
import { validateEmail, validatePassword } from "../validation";

type FieldErrors = {
  email?: string | null;
  password?: string | null;
};

export function LoginForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const savedRedirect = useAppSelector(selectRedirectPath);
  const [login, { isLoading }] = useLoginMutation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const nextErrors: FieldErrors = {
      email: validateEmail(email),
      password: validatePassword(password, 1),
    };
    setErrors(nextErrors);

    if (nextErrors.email || nextErrors.password) {
      return;
    }

    try {
      const response = await login({
        email: email.trim().toLowerCase(),
        password,
      }).unwrap();

      dispatch(
        setUser({
          user: response.data.user,
          token: response.data.accessToken,
        })
      );

      const destination =
        savedRedirect && savedRedirect.startsWith("/") ? savedRedirect : "/";
      dispatch(setRedirectPath(null));
      router.push(destination);
    } catch (error) {
      const parsed = parseApiError(
        error,
        "Unable to sign in right now. Please try again."
      );
      setFormError(parsed.message);
      if (parsed.fieldErrors.email || parsed.fieldErrors.password) {
        setErrors((prev) => ({
          ...prev,
          ...(parsed.fieldErrors.email && { email: parsed.fieldErrors.email }),
          ...(parsed.fieldErrors.password && {
            password: parsed.fieldErrors.password,
          }),
        }));
      }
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

        <FormField
          id="login-email"
          name="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="Enter your registered email"
          value={email}
          error={errors.email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email) {
              setErrors((prev) => ({ ...prev, email: null }));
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

        <AuthSubmitButton loading={isLoading} loadingText="Signing in...">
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
