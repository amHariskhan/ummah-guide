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

// Same size and centering as the real PageHeader banner, so nothing jumps
export function HeaderSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-800 px-6 py-16 md:py-20"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center">
        <div className="h-10 w-72 max-w-full animate-pulse rounded-xl bg-white/15 md:h-12" />
        <div className="mb-1 mt-5 h-5 w-96 max-w-full animate-pulse rounded-lg bg-white/10" />
      </div>
    </div>
  );
}