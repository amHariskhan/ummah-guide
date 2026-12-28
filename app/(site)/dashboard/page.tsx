import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { CheckCircle2, Clock, MessageCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatChatTime } from "@/lib/format";
import PageHeader from "@/components/PageHeader";
import Avatar from "@/components/Avatar";

export default async function DashboardPage() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (me?.role !== "scholar") redirect("/");

  const [{ data: questions }, { data: scholar }] = await Promise.all([
    supabase
      .from("questions")
      .select("id, title, status, user_id, last_sender_id, last_message_at, last_message_preview")
      .eq("scholar_id", user.id)
      .order("last_message_at", { ascending: true }),
    supabase
      .from("scholar_profiles")
      .select("status, specialty")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  const all = questions ?? [];
  const open = all.filter((q) => q.status === "pending");
  const answered = all.filter((q) => q.status === "answered");
  // Waiting = still open AND the last message is from the asker (oldest first)
  const waiting = open.filter((q) => q.last_sender_id !== user.id);

  const askerIds = [...new Set(waiting.map((q) => q.user_id))];
  const { data: askers } = askerIds.length
    ? await supabase.from("profiles").select("id, full_name, avatar_path").in("id", askerIds)
    : { data: [] };
  const askerMap = new Map((askers ?? []).map((a) => [a.id, a]));

  const stats = [
    { label: "Waiting for your reply", value: waiting.length, Icon: Clock },
    { label: "Open chats", value: open.length, Icon: MessageCircle },
    { label: "Answered", value: answered.length, Icon: CheckCircle2 },
  ];

  const isApproved = scholar?.status === "approved" && scholar.specialty !== null;

  return (
    <>
      <PageHeader title="Scholar Dashboard" subtitle="Your questions at a glance." />

      <main className="bg-linear-to-b from-emerald-100/70 via-emerald-50 to-white px-4 py-10">
        <div className="mx-auto max-w-3xl space-y-8">
          {!isApproved && (
            <div className="rounded-2xl border border-gold-300 bg-gold-300/15 p-4 text-sm text-emerald-900">
              Your profile is not public yet.{" "}
              <Link href="/scholars/profile" className="font-semibold underline">
                Check your profile
              </Link>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map(({ label, value, Icon }) => (
              <div key={label} className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
                <Icon className="h-6 w-6 text-emerald-700" />
                <p className="font-heading mt-3 text-3xl font-bold text-emerald-950">{value}</p>
                <p className="text-sm text-gray-500">{label}</p>
              </div>
            ))}
          </div>

          <section>
            <h2 className="font-heading text-2xl font-bold text-emerald-950">
              Waiting for your reply
            </h2>

            {waiting.length === 0 ? (
              <p className="mt-4 rounded-3xl border border-emerald-100 bg-white p-8 text-center text-gray-500">
                No one is waiting for a reply.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {waiting.map((q) => {
                  const asker = askerMap.get(q.user_id);
                  const name = asker?.full_name ?? "User";
                  return (
                    <li key={q.id}>
                      <Link
                        href={`/chats/${q.id}`}
                        className="flex items-center gap-4 rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-lg"
                      >
                        <Avatar name={name} path={asker?.avatar_path} className="h-12 w-12 text-lg" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-emerald-950">{q.title}</p>
                          <p className="truncate text-sm text-gray-500">
                            {name}: {q.last_message_preview}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs text-gray-400">
                          {formatChatTime(q.last_message_at)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </main>
    </>
  );
}