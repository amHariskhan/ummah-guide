// Small building blocks for loading screens (server-safe, no "use client" needed)

export function Skeleton({ className = "" }: { className?: string }) {
  // Default corner radius, unless the caller passes its own "rounded-..." class
  const rounded = className.includes("rounded") ? "" : "rounded-xl";
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse bg-emerald-900/10 ${rounded} ${className}`}
    />
  );
}

// Looks like the dark emerald PageHeader banner, so there is no visual jump
export function HeaderSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-800 px-4 py-14"
    >
      <div className="mx-auto max-w-6xl space-y-3">
        <div className="h-9 w-64 max-w-full animate-pulse rounded-xl bg-white/15" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-white/10" />
      </div>
    </div>
  );
}