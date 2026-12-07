"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// The shape of the data this form works with
type ScholarProfile = {
  specialty: string | null;
  qualification: string | null;
  experience_years: number | null;
  bio: string | null;
};

const SPECIALTIES = [
  "Fiqh (Islamic Jurisprudence)",
  "Hadith",
  "Tafsir (Quran Interpretation)",
  "Aqeedah (Beliefs)",
  "Family & Marriage",
  "Islamic Finance & Business",
  "General Guidance",
];

const labelClass = "block text-sm font-medium text-gray-700";
const inputClass =
  "mt-1.5 w-full rounded-xl border border-gray-200 bg-white/90 px-4 py-2.5 text-gray-900 placeholder:text-gray-400 shadow-sm transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/15";

export default function ScholarProfileForm({
  userId,
  initialData,
}: {
  userId: string;
  initialData: ScholarProfile | null;
}) {
  const router = useRouter();

  // Start with saved values if they exist, otherwise empty
  const [specialty, setSpecialty] = useState(initialData?.specialty ?? "");
  const [qualification, setQualification] = useState(initialData?.qualification ?? "");
  const [experienceYears, setExperienceYears] = useState(
    initialData?.experience_years?.toString() ?? ""
  );
  const [bio, setBio] = useState(initialData?.bio ?? "");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = createClient();
    setError("");
    setMessage("");
    setLoading(true);

    // upsert = insert if new, update if it already exists
    const { error } = await supabase.from("scholar_profiles").upsert({
      id: userId,
      specialty,
      qualification,
      experience_years: Number(experienceYears),
      bio,
      status: "pending",
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Profile saved! It is now waiting for admin approval.");
    router.refresh(); // reload server data so the status box updates
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div>
        <label className={labelClass}>Specialty</label>
        <select
          required
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          className={inputClass}
        >
          <option value="">Select your specialty</option>
          {SPECIALTIES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass}>Qualification</label>
        <input
          type="text"
          required
          placeholder="e.g. Dars-e-Nizami, Jamia Binoria / MA Islamic Studies"
          value={qualification}
          onChange={(e) => setQualification(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Years of experience</label>
        <input
          type="number"
          required
          min={0}
          max={80}
          value={experienceYears}
          onChange={(e) => setExperienceYears(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Bio</label>
        <textarea
          required
          rows={5}
          placeholder="Tell users about your background, teaching, and the areas you can guide them in."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className={inputClass}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-emerald-700 to-teal-600 py-3 font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-gold-400/40 disabled:translate-y-0 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Send className="h-5 w-5" />
            Save &amp; Submit for Review
          </>
        )}
      </button>
    </form>
  );
}