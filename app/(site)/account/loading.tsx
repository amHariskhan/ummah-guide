import { HeaderSkeleton, Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="min-h-screen bg-linear-to-b from-emerald-50/70 via-white to-white"
    >
      <span className="sr-only">Loading your account...</span>
      <HeaderSkeleton />

      <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
        <div className="space-y-6 rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl shadow-emerald-900/5 backdrop-blur sm:p-8">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-6 w-24" />
          </div>
          <div className="flex items-center gap-5">
            <Skeleton className="h-24 w-24 shrink-0 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-3 w-52" />
            </div>
          </div>
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-16 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full" />
        </div>

        <div className="space-y-4 rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl shadow-emerald-900/5 backdrop-blur sm:p-8">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-6 w-32" />
          </div>
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </main>
  );
}