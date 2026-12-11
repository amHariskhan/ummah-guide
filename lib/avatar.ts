// Public URL of a profile photo stored in the "avatars" bucket.
// Works in server AND client components (no Supabase client needed).
export function avatarUrl(path: string | null | undefined) {
  if (!path) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${path}`;
}