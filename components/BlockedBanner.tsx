import { connection } from "next/server";
import { Ban } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

// Shows a red bar at the top of the site if the logged-in user is blocked
export default async function BlockedBanner() {
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_blocked")
    .eq("id", user.id)
    .single();

  if (!profile?.is_blocked) return null;

  return (
    <div
      role="alert"
      className="border-b border-red-200 bg-linear-to-r from-red-50 via-rose-50 to-red-50 px-4 py-3"
    >
      <div className="mx-auto flex max-w-6xl items-start gap-3 text-sm text-red-800 sm:items-center">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700 ring-1 ring-red-200">
          <Ban className="h-4 w-4" />
        </span>
        <p>
          <span className="font-semibold">Account suspended.</span> You can read your
          conversations, but you cannot ask new questions or send messages.
        </p>
      </div>
    </div>
  );
}