import { HeaderSkeleton, Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="min-h-screen bg-linear-to-b from-emerald-50/70 via-white to-white"
    >
      <span className="sr-only">Loading scholars...</span>
      <HeaderSkeleton />

      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl shadow-emerald-900/5 backdrop-blur"
            >
              <div className="flex items-center gap-4">
                <Skeleton className="h-14 w-14 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <div className="mt-5 space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
              </div>
              <Skeleton className="mt-6 h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}