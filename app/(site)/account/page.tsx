import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, KeyRound, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import AvatarUploader from "@/components/AvatarUploader";
import AccountProfileForm from "@/components/AccountProfileForm";
import ChangePasswordForm from "@/components/ChangePasswordForm";

// e.g. "14 Oct 2026"
function shortDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    timeZone: "Asia/Karachi",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function AccountPage() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, avatar_path")
    .eq("id", user.id)
    .single();

  const name = profile?.full_name ?? "";
  const role = profile?.role ?? "user";

  return (
    <main className="min-h-screen bg-linear-to-b from-emerald-50/70 via-white to-white">
      <PageHeader title="My Account" subtitle="Manage your profile photo, details and password." />

      <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
        {/* Profile */}
        <Reveal>
          <section className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl shadow-emerald-900/5 backdrop-blur sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-gold-400/60">
                <UserRound className="h-5 w-5" />
              </span>
              <h2 className="font-heading text-xl font-bold text-emerald-900">Profile</h2>
            </div>

            <AvatarUploader userId={user.id} name={name} initialPath={profile?.avatar_path ?? null} />

            <div className="my-8 border-t border-emerald-100" />

            <AccountProfileForm
              userId={user.id}
              initialName={name}
              email={user.email ?? ""}
              role={role}
              memberSince={shortDate(user.created_at)}
            />
          </section>
        </Reveal>

        {/* Scholars: shortcut to their scholar profile */}
        {role === "scholar" && (
          <Reveal delay={0.05}>
            <Link
              href="/scholars/profile"
              className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-emerald-50/70 px-5 py-4 text-sm font-medium text-emerald-800 transition hover:border-gold-300 hover:bg-emerald-50"
            >
              Edit your scholar profile and certificates
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        )}

        {/* Security */}
        <Reveal delay={0.1}>
          <section className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl shadow-emerald-900/5 backdrop-blur sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-gold-400/60">
                <KeyRound className="h-5 w-5" />
              </span>
              <h2 className="font-heading text-xl font-bold text-emerald-900">Password</h2>
            </div>
            <p className="mb-6 mt-2 text-sm text-gray-500">
              Choose a strong password you don&apos;t use anywhere else. Changing it logs you out
              of your other devices.
            </p>
            <ChangePasswordForm email={user.email ?? ""} />
          </section>
        </Reveal>
      </div>
    </main>
  );
}