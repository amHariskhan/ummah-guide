export default function Loading() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading dashboard</span>
      <div className="h-48 animate-pulse bg-emerald-900" />
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-3xl bg-emerald-100" />
          ))}
        </div>
        <div className="mt-8 h-40 animate-pulse rounded-3xl bg-emerald-100" />
      </div>
    </div>
  );
}