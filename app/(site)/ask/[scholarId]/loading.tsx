import { HeaderSkeleton, Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main role="status" aria-busy="true">
      <span className="sr-only">Loading...</span>
      <HeaderSkeleton />

      <section className="bg-linear-to-b from-emerald-50/60 to-white px-4 py-12">
        <div className="mx-auto max-w-2xl">
          <Skeleton className="h-5 w-32" />

          <div className="mt-6 rounded-3xl border border-emerald-100 bg-white p-8 shadow-xl shadow-emerald-900/10">
            <Skeleton className="h-14 w-full rounded-2xl" />

            <div className="mt-8 space-y-5">
              <div className="space-y-2">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-12 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-40" />
                <Skeleton className="h-44 w-full" />
              </div>
              <Skeleton className="h-12 w-full rounded-full" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}