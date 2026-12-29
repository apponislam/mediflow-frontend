import { Suspense } from "react";
import type { Metadata } from "next";
import { QueueView } from "@/components/dashboard/modules/QueueView";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
    title: "Live queue — MediFlow",
};

export default function QueuePage() {
    return (
        <Suspense
            fallback={
                <div className="space-y-6">
                    <Skeleton className="h-12 w-64 rounded-lg" />
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Skeleton className="h-24 rounded-2xl" />
                        <Skeleton className="h-24 rounded-2xl" />
                        <Skeleton className="h-24 rounded-2xl" />
                    </div>
                    <Skeleton className="h-64 w-full rounded-2xl" />
                </div>
            }
        >
            <QueueView />
        </Suspense>
    );
}
