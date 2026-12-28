import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forms/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot password — MediFlow",
  description: "Recover your MediFlow account with a 6-digit verification code.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
