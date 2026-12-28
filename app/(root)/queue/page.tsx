import { Suspense } from "react";
import type { Metadata } from "next";
import { PublicQueueView } from "@/components/public/PublicQueueView";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
    title: "Live Queue — MediFlow",
    description: "Check real-time doctor consultation queue progress across MediFlow branches.",
};

export default function PublicQueuePage() {
    return (
        <Suspense
            fallback={
                <div className="mx-auto w-full max-w-7xl space-y-6 px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
                    <Skeleton className="h-12 w-80 rounded-lg" />
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Skeleton className="h-28 rounded-2xl" />
                        <Skeleton className="h-28 rounded-2xl" />
                        <Skeleton className="h-28 rounded-2xl" />
                    </div>
                    <Skeleton className="h-64 w-full rounded-2xl" />
                </div>
            }
        >
            <PublicQueueView />
        </Suspense>
    );
}
