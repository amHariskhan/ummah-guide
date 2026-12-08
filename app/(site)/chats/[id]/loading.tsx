import { Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="min-h-screen bg-linear-to-b from-emerald-50/70 via-white to-white px-4 py-8"
    >
      <span className="sr-only">Loading chat...</span>

      <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-white/70 bg-white/80 shadow-xl shadow-emerald-900/5 backdrop-blur">
        {/* chat header */}
        <div className="flex items-center gap-3 border-b border-gray-100 p-4">
          <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>

        {/* message bubbles */}
        <div className="space-y-4 p-4 sm:p-6">
          <Skeleton className="h-16 w-3/5 rounded-2xl" />
          <div className="flex justify-end">
            <Skeleton className="h-12 w-1/2 rounded-2xl" />
          </div>
          <Skeleton className="h-20 w-2/3 rounded-2xl" />
          <div className="flex justify-end">
            <Skeleton className="h-10 w-2/5 rounded-2xl" />
          </div>
        </div>

        {/* input bar */}
        <div className="flex items-center gap-3 border-t border-gray-100 p-4">
          <Skeleton className="h-11 flex-1 rounded-full" />
          <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
        </div>
      </div>
    </main>
  );
}