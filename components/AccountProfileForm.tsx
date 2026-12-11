"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const labelClass = "block text-sm font-medium text-gray-700";
const inputClass =
  "mt-1.5 w-full rounded-xl border border-gray-200 bg-white/90 px-4 py-2.5 text-gray-900 shadow-sm transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/15";

export default function AccountProfileForm({
  userId,
  initialName,
  email,
  role,
  memberSince,
}: {
  userId: string;
  initialName: string;
  email: string;
  role: string;
  memberSince: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [saved, setSaved] = useState(initialName); // last saved value
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const dirty = name.trim() !== saved;

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 80) {
      setError("Your name must be between 2 and 80 characters.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data, error: dbError } = await supabase
      .from("profiles")
      .update({ full_name: trimmed })
      .eq("id", userId)
      .select("id");
    setLoading(false);

    if (dbError || !data || data.length === 0) {
      setError("Could not save your name. Please try again.");
      return;
    }

    setName(trimmed);
    setSaved(trimmed);
    setMessage("Name updated.");
    router.refresh(); // updates the navbar greeting
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div>
        <label className={labelClass}>Full name</label>
        <input
          type="text"
          required
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Email</label>
        <input
          type="email"
          value={email}
          readOnly
          className={`${inputClass} cursor-not-allowed bg-gray-50 text-gray-500`}
        />
        <p className="mt-1.5 text-xs text-gray-500">
          Changing your email will be available soon.
        </p>
      </div>

      <dl className="grid gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-gray-500">Account type</dt>
          <dd className="mt-0.5 font-semibold capitalize text-emerald-900">{role}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Member since</dt>
          <dd className="mt-0.5 font-semibold text-emerald-900">{memberSince}</dd>
        </div>
      </dl>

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
        disabled={loading || !dirty}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-emerald-700 to-teal-600 py-3 font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-gold-400/40 disabled:translate-y-0 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="h-5 w-5" />
            Save changes
          </>
        )}
      </button>
    </form>
  );
}