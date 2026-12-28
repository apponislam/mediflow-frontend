import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions — MediFlow",
  description:
    "Standard terms and conditions for using MediFlow appointments, queue tracking, and diagnostic services.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "demo-notice",
    heading: "Demonstration Notice",
    paragraphs: [
      "MediFlow is a demonstration healthcare and diagnostic platform. All patient names, doctor schedules, branches, appointments, and lab reports shown on this site are fictional sample data.",
      "Do not submit real personal identification numbers, sensitive medical histories, or live payment details.",
    ],
  },
  {
    id: "appointments",
    heading: "Appointments & Queue Tracking",
    paragraphs: [
      "Appointment bookings are subject to slot availability at the selected branch. Please arrive at least 10 minutes before your scheduled consultation time.",
      "Queue numbers and estimated wait times are updated to help you plan your visit, but emergencies or complex consultations may cause schedule adjustments.",
    ],
  },
  {
    id: "diagnostics",
    heading: "Diagnostic Tests & Reports",
    paragraphs: [
      "Diagnostic reports are released only after laboratory review and authorization. Digital reports are provided for patient convenience and should be interpreted by a qualified healthcare professional.",
    ],
  },
  {
    id: "accounts",
    heading: "User Accounts & Responsibilities",
    paragraphs: [
      "You are responsible for keeping your sign-in credentials secure and providing accurate contact details so schedule changes and report notifications can reach you on time.",
      "Unauthorized access, scraping, or attempts to interfere with platform security or data integrity are strictly prohibited.",
    ],
  },
  {
    id: "changes",
    heading: "Changes to These Terms",
    paragraphs: [
      "We may update these Terms & Conditions from time to time as new services are introduced. Continued use of the platform after updates indicates acceptance of the revised terms.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms & Conditions"
      updatedAt="December 28, 2026"
      intro="These terms outline how MediFlow's online booking, live queue tracking, and digital diagnostic portal may be used across our branches."
      sections={SECTIONS}
      relatedLink={{
        label: "Read Privacy Policy",
        href: "/privacy",
      }}
    />
  );
}
