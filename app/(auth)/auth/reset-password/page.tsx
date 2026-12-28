import { Suspense } from "react";
import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/forms/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset password — MediFlow",
  description: "Set a new password for your MediFlow account.",
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4" aria-busy="true">
          <div className="h-3 w-28 animate-pulse rounded bg-muted" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-11 w-full animate-pulse rounded-lg bg-muted" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
