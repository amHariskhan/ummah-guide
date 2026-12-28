-- 1) Column that remembers where the profile photo is stored
alter table public.profiles add column if not exists avatar_path text;

-- 2) Users may update ONLY their own name + photo (column grant) on their own row (policy).
--    Role and is_blocked stay protected.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, avatar_path) on public.profiles to authenticated;

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 3) Database-side checks (the browser can be bypassed)
create or replace function public.profiles_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.full_name is distinct from old.full_name then
    new.full_name := trim(new.full_name);
    if char_length(new.full_name) not between 2 and 80 then
      raise exception 'Name must be between 2 and 80 characters';
    end if;
  end if;

  -- a photo path must live inside the user's own folder
  if new.avatar_path is distinct from old.avatar_path
     and new.avatar_path is not null
     and new.avatar_path not like old.id::text || '/%' then
    raise exception 'Invalid photo path';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_before_update on public.profiles;
create trigger profiles_before_update
  before update on public.profiles
  for each row execute function public.profiles_before_update();

-- 4) Public "avatars" bucket (max 1 MB, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "Avatar files: upload own" on storage.objects;
create policy "Avatar files: upload own"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (auth.uid())::text);

drop policy if exists "Avatar files: view own" on storage.objects;
create policy "Avatar files: view own"
  on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (auth.uid())::text);

drop policy if exists "Avatar files: delete own" on storage.objects;
create policy "Avatar files: delete own"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (auth.uid())::text);
  -- =========================================
-- 10. PROFILE PHOTO + SELF-SERVICE NAME (migration 2026-12-10_profile_avatar.sql)
-- =========================================
-- (paste the full contents of database/migrations/2026-12-10_profile_avatar.sql here)