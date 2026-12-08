import { Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="min-h-screen bg-linear-to-b from-emerald-100/70 via-emerald-50 to-white px-4 py-8"
    >
      <span className="sr-only">Loading chat...</span>

      <div className="mx-auto max-w-3xl">
        <Skeleton className="h-5 w-32" />

        <div className="mt-4 overflow-hidden rounded-3xl border border-emerald-100 bg-white/80 shadow-xl shadow-emerald-900/10 backdrop-blur">
          {/* header */}
          <div className="flex items-center gap-4 border-b border-emerald-100 px-5 py-4">
            <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56 max-w-full" />
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>

          {/* messages */}
          <div className="h-[60vh] space-y-3 overflow-hidden px-4 py-6">
            <Skeleton className="h-16 w-3/5 rounded-2xl" />
            <div className="flex justify-end">
              <Skeleton className="h-12 w-1/2 rounded-2xl" />
            </div>
            <Skeleton className="h-20 w-2/3 rounded-2xl" />
            <div className="flex justify-end">
              <Skeleton className="h-10 w-2/5 rounded-2xl" />
            </div>
          </div>

          {/* input */}
          <div className="flex items-end gap-3 border-t border-emerald-100 p-4">
            <Skeleton className="h-12 flex-1 rounded-2xl" />
            <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
          </div>
        </div>
      </div>
    </main>
  );
}