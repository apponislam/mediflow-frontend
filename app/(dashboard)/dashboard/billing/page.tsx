import type { Metadata } from "next";
import { BillingView } from "@/components/dashboard/modules/BillingView";

export const metadata: Metadata = {
    title: "Billing — MediFlow",
};

export default function BillingPage() {
    return <BillingView />;
}
