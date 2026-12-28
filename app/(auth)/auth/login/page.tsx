import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/forms/LoginForm";

export const metadata: Metadata = {
  title: "Sign in — MediFlow",
  description: "Sign in to access your MediFlow appointments, queue status, and lab reports.",
};

export default function LoginPage() {
  return <LoginForm />;
}
