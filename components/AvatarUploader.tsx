"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Camera, CheckCircle2, Loader2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Avatar from "@/components/Avatar";

const MAX_INPUT = 8 * 1024 * 1024; // phone photos are big; we shrink them below
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const SIZE = 256;

// Crop the middle square of the picture and shrink it to 256 x 256 (JPEG)
async function toSquareJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - side) / 2;
  const sy = (bitmap.height - side) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  ctx.fillStyle = "#ffffff"; // transparent PNGs get a white background
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, SIZE, SIZE);
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not encode image"))),
      "image/jpeg",
      0.85
    )
  );
}

export default function AvatarUploader({
  userId,
  name,
  initialPath,
}: {
  userId: string;
  name: string;
  initialPath: string | null;
}) {
  const router = useRouter();
  const [path, setPath] = useState<string | null>(initialPath);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    input.value = ""; // lets the same file be chosen again later
    if (!file) return;

    setError("");
    setMessage("");

    if (!ALLOWED.includes(file.type)) {
      setError("Please choose a JPG, PNG or WEBP image.");
      return;
    }
    if (file.size > MAX_INPUT) {
      setError("That image is too large. Please choose one under 8 MB.");
      return;
    }

    setBusy(true);
    const supabase = createClient();

    try {
      const blob = await toSquareJpeg(file);
      const newPath = `${userId}/avatar-${Date.now()}.jpg`;

      // 1) upload the new file
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(newPath, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (uploadError) throw uploadError;

      // 2) point the profile at it
      const { data, error: dbError } = await supabase
        .from("profiles")
        .update({ avatar_path: newPath })
        .eq("id", userId)
        .select("id");

      if (dbError || !data || data.length === 0) {
        await supabase.storage.from("avatars").remove([newPath]); // undo the upload
        throw dbError ?? new Error("Update was blocked");
      }

      // 3) delete the old file (best effort)
      const oldPath = path;
      setPath(newPath);
      if (oldPath) await supabase.storage.from("avatars").remove([oldPath]);

      setMessage("Photo updated.");
      router.refresh(); // updates the navbar picture too
    } catch {
      setError("Could not update your photo. Please try a different image.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    if (!path || !confirm("Remove your profile photo?")) return;

    setBusy(true);
    setError("");
    setMessage("");
    const supabase = createClient();

    const { data, error: dbError } = await supabase
      .from("profiles")
      .update({ avatar_path: null })
      .eq("id", userId)
      .select("id");

    if (dbError || !data || data.length === 0) {
      setBusy(false);
      setError("Could not remove your photo. Please try again.");
      return;
    }

    await supabase.storage.from("avatars").remove([path]);
    setPath(null);
    setBusy(false);
    setMessage("Photo removed.");
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative">
          <Avatar name={name} path={path} className="h-24 w-24 text-4xl" />
          {busy && (
            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-emerald-950/50">
              <Loader2 className="h-6 w-6 animate-spin text-white" />
            </span>
          )}
        </div>

        <div className="text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <label
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-linear-to-r from-emerald-700 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-900/20 transition hover:-translate-y-0.5 focus-within:ring-4 focus-within:ring-gold-400/40 ${
                busy ? "pointer-events-none opacity-60" : ""
              }`}
            >
              <Camera className="h-4 w-4" />
              {path ? "Change photo" : "Upload photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFile}
                disabled={busy}
                className="sr-only"
              />
            </label>

            {path && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-gray-500">
            JPG, PNG or WEBP. We crop it to a square automatically.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}