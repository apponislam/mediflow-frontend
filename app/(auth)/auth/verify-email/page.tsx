import { Suspense } from "react";
import type { Metadata } from "next";
import { VerifyEmailView } from "@/components/auth/forms/VerifyEmailView";

export const metadata: Metadata = {
  title: "Verify email — MediFlow",
  description: "Confirm your email address for your MediFlow account.",
};

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4" aria-busy="true">
          <div className="h-3 w-28 animate-pulse rounded bg-muted" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-muted" />
        </div>
      }
    >
      <VerifyEmailView />
    </Suspense>
  );
}
