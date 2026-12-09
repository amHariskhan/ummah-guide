import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Info, Clock, BadgeCheck, XCircle, UserRound, Award } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import ScholarProfileForm from "@/components/ScholarProfileForm";
import CertificateUploader from "@/components/CertificateUploader";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";

type Tone = "info" | "pending" | "approved" | "rejected";

const TONES: Record<Tone, { box: string; chip: string }> = {
  info: {
    box: "border-sky-200 bg-sky-50/80 text-sky-900",
    chip: "bg-sky-100 text-sky-700",
  },
  pending: {
    box: "border-amber-200 bg-amber-50/80 text-amber-900",
    chip: "bg-amber-100 text-amber-700",
  },
  approved: {
    box: "border-emerald-200 bg-emerald-50/80 text-emerald-900",
    chip: "bg-emerald-100 text-emerald-700",
  },
  rejected: {
    box: "border-red-200 bg-red-50/80 text-red-900",
    chip: "bg-red-100 text-red-700",
  },
};

function StatusBanner({
  tone,
  icon: Icon,
  title,
  children,
}: {
  tone: Tone;
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  const t = TONES[tone];
  return (
    <div className={`flex items-start gap-3 rounded-2xl border p-4 backdrop-blur ${t.box}`}>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${t.chip}`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-sm opacity-90">{children}</p>
      </div>
    </div>
  );
}

export default async function ScholarProfilePage() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Not logged in → login
  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  // Not a scholar → home
  if (profile?.role !== "scholar") {
    redirect("/");
  }

  // Get their scholar profile (might not exist yet)
  const { data: scholarProfile } = await supabase
    .from("scholar_profiles")
    .select("specialty, qualification, experience_years, bio, status")
    .eq("id", user.id)
    .maybeSingle();

    // The signup trigger creates an EMPTY scholar row (status "pending").
  // Until the form is saved (specialty is required), it counts as "not submitted".
  const submitted = !!scholarProfile?.specialty;
  const status = submitted ? scholarProfile?.status : undefined;

  // Get this scholar's certificates
  const { data: certRows } = await supabase
    .from("certificates")
    .select("id, title, file_path")
    .eq("scholar_id", user.id)
    .order("created_at", { ascending: false });

  // Files are private, so we create temporary links (valid 1 hour) to view them
  let certificates: { id: string; title: string; file_path: string; url: string | null }[] = [];

  if (certRows && certRows.length > 0) {
    const { data: signed } = await supabase.storage
      .from("certificates")
      .createSignedUrls(
        certRows.map((c) => c.file_path),
        3600
      );

    certificates = certRows.map((c) => ({
      ...c,
      url: signed?.find((s) => s.path === c.file_path)?.signedUrl ?? null,
    }));
  }

  return (
    <main className="min-h-screen bg-linear-to-b from-emerald-50/70 via-white to-white">
      <PageHeader
        title="My Scholar Profile"
        subtitle={`Assalamu Alaikum, ${profile.full_name}. Complete your profile so users can find you.`}
      />

      <div className="mx-auto max-w-2xl px-4 py-10">
        {/* Status box */}
        <Reveal>
          {!submitted && (
            <StatusBanner tone="info" icon={Info} title="Profile not submitted yet">
              Fill in the form below to submit your profile for review.
            </StatusBanner>
          )}
          {status === "pending" && (
            <StatusBanner tone="pending" icon={Clock} title="Under review">
              The admin will verify your details soon.
            </StatusBanner>
          )}
          {status === "approved" && (
            <StatusBanner tone="approved" icon={BadgeCheck} title="Verified and visible to users">
              Editing your profile will send it for review again.
            </StatusBanner>
          )}
          {status === "rejected" && (
            <StatusBanner tone="rejected" icon={XCircle} title="Profile not approved">
              Please update your details and submit again.
            </StatusBanner>
          )}
        </Reveal>

        {/* Profile form */}
        <Reveal delay={0.1} className="mt-6">
          <section className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl shadow-emerald-900/5 backdrop-blur sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-gold-400/60">
                <UserRound className="h-5 w-5" />
              </span>
              <h2 className="font-heading text-xl font-bold text-emerald-900">
                Profile details
              </h2>
            </div>
            <ScholarProfileForm userId={user.id} initialData={scholarProfile} />
          </section>
        </Reveal>

        {/* Certificates */}
        <Reveal delay={0.15} className="mt-6">
          <section className="rounded-3xl border border-white/70 bg-white/80 p-6 shadow-xl shadow-emerald-900/5 backdrop-blur sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-gold-400/60">
                <Award className="h-5 w-5" />
              </span>
              <h2 className="font-heading text-xl font-bold text-emerald-900">
                Certificates &amp; Degrees
              </h2>
            </div>
            <p className="mb-6 mt-2 text-sm text-gray-500">
              Upload proof of your qualifications. Only you and the admin can see these files.
            </p>
            <CertificateUploader userId={user.id} certificates={certificates} />
          </section>
        </Reveal>
      </div>
    </main>
  );
}