import { Suspense } from "react";
import type { Metadata } from "next";
import { VerifyOtpForm } from "@/components/auth/forms/VerifyOtpForm";

export const metadata: Metadata = {
  title: "Verify code — MediFlow",
  description: "Enter the 6-digit verification code sent to your email or phone.",
};

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4" aria-busy="true">
          <div className="h-3 w-24 animate-pulse rounded bg-muted" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-14 w-full animate-pulse rounded-xl bg-muted" />
        </div>
      }
    >
      <VerifyOtpForm />
    </Suspense>
  );
}
