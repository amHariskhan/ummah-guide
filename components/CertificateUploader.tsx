"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Certificate = {
  id: string;
  title: string;
  file_path: string;
  url: string | null;
};

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

const labelClass = "block text-sm font-medium text-gray-700";
const inputClass =
  "mt-1.5 w-full rounded-xl border border-gray-200 bg-white/90 px-4 py-2.5 text-gray-900 placeholder:text-gray-400 shadow-sm transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/15";

export default function CertificateUploader({
  userId,
  certificates,
}: {
  userId: string;
  certificates: Certificate[];
}) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError("");
    setMessage("");

    if (!file) {
      setError("Please choose a file.");
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only PDF, JPG, PNG or WEBP files are allowed.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("File is too large. Maximum size is 5 MB.");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `${userId}/${Date.now()}-${safeName}`;

    // 1) Upload the file to Storage
    const { error: uploadError } = await supabase.storage
      .from("certificates")
      .upload(filePath, file);

    if (uploadError) {
      setLoading(false);
      setError(uploadError.message);
      return;
    }

    // 2) Save a record of it in the database
    const { error: insertError } = await supabase.from("certificates").insert({
      scholar_id: userId,
      title,
      file_path: filePath,
    });

    if (insertError) {
      await supabase.storage.from("certificates").remove([filePath]);
      setLoading(false);
      setError(insertError.message);
      return;
    }

    setLoading(false);
    setTitle("");
    setFile(null);
    form.reset();
    setMessage("Certificate uploaded successfully!");
    router.refresh();
  }

  async function handleDelete(cert: Certificate) {
    if (!confirm(`Delete "${cert.title}"?`)) return;

    setDeletingId(cert.id);
    setError("");
    setMessage("");
    const supabase = createClient();

    await supabase.storage.from("certificates").remove([cert.file_path]);
    const { error } = await supabase.from("certificates").delete().eq("id", cert.id);

    setDeletingId(null);

    if (error) {
      setError(error.message);
      return;
    }

    router.refresh();
  }

  return (
    <div>
      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <label className={labelClass}>Certificate title</label>
          <input
            type="text"
            required
            placeholder="e.g. Shahadat-ul-Aalamiyah, Ijazah in Hadith"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <span className={labelClass}>File (PDF, JPG, PNG, WEBP – max 5 MB)</span>
          <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-6 text-center transition hover:border-gold-400 hover:bg-emerald-50 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/15">
            <UploadCloud className="h-8 w-8 text-emerald-600" />
            {file ? (
              <span className="max-w-full truncate text-sm font-medium text-emerald-900">
                {file.name}
              </span>
            ) : (
              <span className="text-sm text-gray-600">
                <span className="font-semibold text-emerald-700">Click to choose a file</span>
              </span>
            )}
            <input
              type="file"
              required
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="sr-only"
            />
          </label>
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
              Uploading...
            </>
          ) : (
            <>
              <UploadCloud className="h-5 w-5" />
              Upload Certificate
            </>
          )}
        </button>
      </form>

      <div className="mt-8">
        <h3 className="font-semibold text-gray-800">
          Your certificates ({certificates.length})
        </h3>

        {certificates.length === 0 ? (
          <p className="mt-2 text-sm text-gray-500">No certificates uploaded yet.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {certificates.map((cert) => (
              <li
                key={cert.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white/70 px-4 py-3 transition hover:border-emerald-200 hover:shadow-md"
              >
                <span className="flex min-w-0 items-center gap-3 text-gray-800">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 ring-1 ring-gold-400/60">
                    <FileText className="h-4 w-4" />
                  </span>
                  <span className="truncate">{cert.title}</span>
                </span>

                <div className="flex items-center gap-2">
                  {cert.url && (
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50"
                    >
                      <ExternalLink className="h-4 w-4" />
                      View
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(cert)}
                    disabled={deletingId === cert.id}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === cert.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                    {deletingId === cert.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}