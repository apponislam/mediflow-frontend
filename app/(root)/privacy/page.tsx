import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy — MediFlow",
  description:
    "How MediFlow collects, protects, and uses account, appointment, and diagnostic information.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "information-collected",
    heading: "Information We Collect",
    paragraphs: [
      "When you register or book a visit, we collect basic contact details such as your full name, email address, phone number, and selected branch.",
      "For demonstration purposes, all medical records and diagnostic reports within this environment are fictional and do not represent real patients.",
    ],
  },
  {
    id: "how-we-use",
    heading: "How We Use Your Information",
    paragraphs: [
      "We use account and appointment details to schedule consultations, display live queue updates, notify you of doctor schedule changes, and make verified lab reports accessible across branches.",
      "We do not sell or rent personal contact details to third parties.",
    ],
  },
  {
    id: "access-security",
    heading: "Access Control & Security",
    paragraphs: [
      "Sensitive records are protected through role-based access control on the server side so patients, doctors, laboratory staff, and administrators can only access data relevant to their role.",
      "Passwords are never intended to be stored in plain text, and critical record updates are tracked for accountability.",
    ],
  },
  {
    id: "cookies-sessions",
    heading: "Cookies & Sessions",
    paragraphs: [
      "Essential cookies or tokens may be used to maintain authenticated sessions and protect account forms. You can sign out at any time from your account menu.",
    ],
  },
  {
    id: "your-rights",
    heading: "Your Choices & Contact",
    paragraphs: [
      "You may request updates to your contact details or deletion of your demo account by contacting our support team at mediflow@apponislam.com.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updatedAt="December 28, 2026"
      intro="Protecting patient privacy and maintaining accurate, secure records across branches is central to how MediFlow operates."
      sections={SECTIONS}
      relatedLink={{
        label: "Read Terms & Conditions",
        href: "/terms",
      }}
    />
  );
}
