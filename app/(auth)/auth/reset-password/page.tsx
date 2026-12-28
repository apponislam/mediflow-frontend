import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/forms/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset password — MediFlow",
  description: "Set a new password for your MediFlow account.",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
