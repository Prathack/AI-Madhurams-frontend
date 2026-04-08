"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <div className="pb-20 space-y-12">
            <div className="space-y-4">
                <Skeleton className="h-12 w-64" />
                <Skeleton className="h-4 w-96" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                    <GlassCard key={i} className="h-32 opacity-50">
                        <Skeleton className="h-full w-full" />
                    </GlassCard>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Skeleton className="h-8 w-48" />
                    <GlassCard className="h-64 opacity-50">
                        <Skeleton className="h-full w-full" />
                    </GlassCard>
                </div>
                <div className="space-y-6">
                    <Skeleton className="h-8 w-48" />
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <GlassCard key={i} className="h-20 opacity-50">
                                <Skeleton className="h-full w-full" />
                            </GlassCard>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
