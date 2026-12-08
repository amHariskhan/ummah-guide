import { HeaderSkeleton, Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="min-h-screen bg-linear-to-b from-emerald-50/70 via-white to-white"
    >
      <span className="sr-only">Loading your profile...</span>
      <HeaderSkeleton />

      <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
        {/* status banner */}
        <Skeleton className="h-20 w-full rounded-2xl" />

        {/* profile form card */}
        <div className="space-y-5 rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl shadow-emerald-900/5 backdrop-blur sm:p-8">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-6 w-40" />
          </div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-11 w-full" />
            </div>
          ))}
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>

        {/* certificates card */}
        <div className="space-y-4 rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl shadow-emerald-900/5 backdrop-blur sm:p-8">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-6 w-56" />
          </div>
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      </div>
    </main>
  );
}