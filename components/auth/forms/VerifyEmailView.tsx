"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { useVerifyEmailMutation } from "@/redux/features/auth/authApi";
import { parseApiError } from "@/redux/api/getApiErrorMessage";
import { useAppDispatch } from "@/redux/hooks";
import { updateUserState } from "@/redux/features/auth/authSlice";
import { AuthCardHeader } from "../AuthCardHeader";
import { FormAlert } from "../FormAlert";

export function VerifyEmailView() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";
  const dispatch = useAppDispatch();
  const [verifyEmail] = useVerifyEmailMutation();
  const startedRef = useRef(false);

  const [state, setState] = useState<
    "verifying" | "success" | "error" | "missing"
  >(token ? "verifying" : "missing");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token || startedRef.current) return;
    startedRef.current = true;

    verifyEmail({ token })
      .unwrap()
      .then((response) => {
        dispatch(updateUserState({ isEmailVerified: true }));
        setMessage(response.message || "Email verified successfully.");
        setState("success");
      })
      .catch((error) => {
        const parsed = parseApiError(
          error,
          "This verification link is invalid or has expired."
        );
        setMessage(parsed.message);
        setState("error");
      });
  }, [token, verifyEmail, dispatch]);

  if (state === "verifying") {
    return (
      <div>
        <AuthCardHeader
          eyebrow="Email verification"
          title="Verifying your email"
          description="Please hold on for a moment while we confirm your account."
        />
        <div className="flex items-center gap-2.5 text-[14px] text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
          <span>Checking verification token...</span>
        </div>
      </div>
    );
  }

  if (state === "success") {
    return (
      <div>
        <AuthCardHeader
          eyebrow="Email verified"
          title="Your account is verified"
          description="Thanks for confirming your email address. You can now use all MediFlow services."
        />
        <FormAlert variant="success" className="mb-6">
          {message}
        </FormAlert>
        <Link
          href="/auth/login"
          className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-[14px] font-medium text-primary-foreground transition-colors duration-200 hover:bg-brand-hover"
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
        eyebrow="Email verification"
        title={
          state === "missing"
            ? "Verification link missing"
            : "Verification failed"
        }
        description={
          state === "missing"
            ? "This verification link is incomplete. Open the full link from your email or sign in to request another."
            : "We could not verify your email with this link."
        }
      />
      {message && (
        <FormAlert variant="error" className="mb-6">
          {message}
        </FormAlert>
      )}
      <Link
        href="/auth/login"
        className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-6 text-[14px] font-medium text-primary-foreground transition-colors duration-200 hover:bg-brand-hover"
      >
        Go to sign in
      </Link>
    </div>
  );
}
