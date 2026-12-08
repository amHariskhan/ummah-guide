import { Suspense } from "react";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import FeaturedScholars from "@/components/FeaturedScholars";
import { Skeleton } from "@/components/Skeleton";

// Same layout as FeaturedScholars, so nothing jumps when the real cards load
function ScholarsSkeleton() {
  return (
    <section
      role="status"
      aria-busy="true"
      className="bg-linear-to-b from-white to-emerald-50/70 py-24"
    >
      <span className="sr-only">Loading scholars...</span>

      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-10 w-full max-w-md md:h-12" />
          <Skeleton className="h-4 w-4/5" />
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-3xl border border-emerald-100 bg-white/80 p-7 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <Skeleton className="h-16 w-16 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
              <Skeleton className="mt-5 h-7 w-32 rounded-full" />
              <div className="mt-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <div className="mt-4 space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
              <Skeleton className="mt-6 h-5 w-28" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Suspense fallback={<ScholarsSkeleton />}>
        <FeaturedScholars />
      </Suspense>
    </>
  );
}