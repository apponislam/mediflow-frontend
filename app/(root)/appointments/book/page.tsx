import { Suspense } from "react";
import type { Metadata } from "next";
import { BookAppointmentView } from "@/components/public/BookAppointmentView";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
    title: "Book Appointment — MediFlow",
    description: "Book a conflict-free doctor consultation slot across MediFlow branches.",
};

export default function BookAppointmentPage() {
    return (
        <Suspense
            fallback={
                <div className="mx-auto w-full max-w-3xl space-y-6 px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
                    <Skeleton className="h-10 w-72 rounded-lg" />
                    <Skeleton className="h-96 w-full rounded-2xl" />
                </div>
            }
        >
            <BookAppointmentView />
        </Suspense>
    );
}
