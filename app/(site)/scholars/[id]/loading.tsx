import { Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main role="status" aria-busy="true">
      <span className="sr-only">Loading profile...</span>

      {/* Banner (same size as the real one) */}
      <section className="bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-800">
        <div className="mx-auto max-w-4xl px-6 py-14">
          <div className="h-4 w-24 animate-pulse rounded-lg bg-white/10" />
          <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row">
            <div className="h-24 w-24 shrink-0 animate-pulse rounded-full bg-white/15" />
            <div className="w-full max-w-sm space-y-3">
              <div className="mx-auto h-9 w-3/4 animate-pulse rounded-xl bg-white/15 sm:mx-0" />
              <div className="mx-auto h-5 w-1/3 animate-pulse rounded-lg bg-white/10 sm:mx-0" />
              <div className="mx-auto h-7 w-36 animate-pulse rounded-full bg-white/10 sm:mx-0" />
            </div>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="bg-linear-to-b from-emerald-50/60 to-white py-14">
        <div className="mx-auto grid max-w-4xl gap-8 px-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm lg:col-span-2">
            <Skeleton className="h-7 w-28" />
            <div className="mt-6 space-y-3">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-11/12" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>

          <div className="h-fit rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm">
            <Skeleton className="h-6 w-24" />
            <div className="mt-5 space-y-4">
              {[0, 1].map((i) => (
                <div key={i} className="flex items-start gap-3">
                  <Skeleton className="h-5 w-5 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-4 w-4/5" />
                  </div>
                </div>
              ))}
            </div>
            <Skeleton className="mt-8 h-12 w-full rounded-full" />
          </div>
        </div>
      </section>
    </main>
  );
}