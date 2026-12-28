import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/forms/RegisterForm";

export const metadata: Metadata = {
  title: "Create account — MediFlow",
  description: "Create a unified MediFlow patient profile across every branch.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
