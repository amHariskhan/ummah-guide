import { avatarUrl } from "@/lib/avatar";

export default function Avatar({
  name,
  path,
  className = "h-10 w-10 text-base",
}: {
  name: string;
  path?: string | null;
  className?: string; // size classes, e.g. "h-12 w-12 text-lg"
}) {
  const url = avatarUrl(path);

  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-emerald-600 to-teal-500 font-heading font-bold text-white ring-2 ring-gold-400/70 ${className}`}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="h-full w-full object-cover" />
      ) : (
        (name || "?").charAt(0).toUpperCase()
      )}
    </span>
  );
}