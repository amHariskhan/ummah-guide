import { HeaderSkeleton, Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="min-h-screen bg-linear-to-b from-emerald-50/70 via-white to-white"
    >
      <span className="sr-only">Loading messages...</span>
      <HeaderSkeleton />

      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="divide-y divide-gray-100 rounded-3xl border border-white/70 bg-white/80 p-2 shadow-xl shadow-emerald-900/5 backdrop-blur">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4">
              <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-4/5" />
              </div>
              <Skeleton className="h-3 w-12" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}