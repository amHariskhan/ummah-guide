-- Hide blocked scholars and refuse new questions to them
create or replace function public.scholar_is_blocked(sid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select is_blocked from public.profiles where id = sid), false);
$$;

create policy "Blocked scholars are hidden"
  on public.scholar_profiles as restrictive for select
  using (
    auth.uid() = id
    or public.is_admin()
    or not public.scholar_is_blocked(id)
  );

create policy "No questions to blocked scholars"
  on public.questions as restrictive for insert
  to authenticated
  with check (not public.scholar_is_blocked(scholar_id));
  -- 11. HIDE BLOCKED SCHOLARS
  -- =====================================================================
-- UMMAH GUIDE - COMPLETE DATABASE SCHEMA
-- Matches the live Supabase database as of 10-12-2026
-- (includes the 2026-12-08 questions hardening migration).
-- Use ONLY on a fresh, empty project. Run top to bottom in the SQL Editor.
-- =====================================================================

-- =========================================
-- 1. TABLES
-- =========================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'user' check (role in ('user', 'scholar', 'admin')),
  is_blocked boolean not null default false,
  blocked_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.scholar_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  specialty text,
  qualification text,
  experience_years int,
  bio text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  scholar_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  file_path text not null,
  created_at timestamptz not null default now()
);

create table public.questions (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  scholar_id uuid not null references public.scholar_profiles(id) on delete cascade,
  title text not null,
  body text not null,
  answer text,                                   -- unused (answers live in messages)
  status text not null default 'pending' check (status in ('pending', 'answered')),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  last_message_at timestamptz not null default now(),
  last_message_preview text,
  last_sender_id uuid,
  user_last_read_at timestamptz,
  scholar_last_read_at timestamptz,
  constraint questions_title_length check (char_length(trim(title)) between 1 and 150),
  constraint questions_body_length  check (char_length(trim(body))  between 1 and 3000)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  question_id bigint not null references public.questions(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 3000),
  created_at timestamptz not null default now()
);

create index messages_question_created_idx on public.messages (question_id, created_at);
create index questions_user_idx on public.questions (user_id, last_message_at desc);
create index questions_scholar_idx on public.questions (scholar_id, last_message_at desc);

-- =========================================
-- 2. HELPER FUNCTIONS
-- =========================================
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_blocked()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(
    (select is_blocked from public.profiles where id = auth.uid()),
    false
  );
$$;

create or replace function public.is_question_participant(qid bigint)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.questions q
    where q.id = qid
      and (q.user_id = auth.uid() or q.scholar_id = auth.uid())
  );
$$;

create or replace function public.shares_conversation_with(other uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.questions q
    where (q.user_id = auth.uid() and q.scholar_id = other)
       or (q.scholar_id = auth.uid() and q.user_id = other)
  );
$$;

-- =========================================
-- 3. APP FUNCTIONS (called from the website)
-- =========================================
create or replace function public.mark_conversation_read(qid bigint)
returns void
language sql security definer set search_path = ''
as $$
  update public.questions
  set user_last_read_at = case when user_id = auth.uid() then now() else user_last_read_at end,
      scholar_last_read_at = case when scholar_id = auth.uid() then now() else scholar_last_read_at end
  where id = qid
    and (user_id = auth.uid() or scholar_id = auth.uid());
$$;

create or replace function public.my_unread_counts()
returns table (question_id bigint, unread integer)
language sql stable security definer set search_path = ''
as $$
  select q.id, count(m.id)::integer
  from public.questions q
  join public.messages m on m.question_id = q.id
  where m.sender_id <> auth.uid()
    and (
      (q.user_id = auth.uid()
        and m.created_at > coalesce(q.user_last_read_at, '-infinity'))
      or
      (q.scholar_id = auth.uid()
        and m.created_at > coalesce(q.scholar_last_read_at, '-infinity'))
    )
  group by q.id;
$$;

create or replace function public.admin_list_users()
returns table (
  id uuid,
  email text,
  full_name text,
  role text,
  is_blocked boolean,
  created_at timestamptz,
  last_sign_in_at timestamptz
)
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Not allowed';
  end if;

  return query
    select p.id,
           u.email::text,
           p.full_name::text,
           p.role::text,
           p.is_blocked,
           u.created_at,
           u.last_sign_in_at
    from public.profiles p
    join auth.users u on u.id = p.id
    order by u.created_at desc;
end;
$$;

create or replace function public.admin_set_blocked(target uuid, blocked boolean)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Not allowed';
  end if;

  if target = auth.uid() then
    raise exception 'You cannot block yourself';
  end if;

  if exists (select 1 from public.profiles where id = target and role = 'admin') then
    raise exception 'Admins cannot be blocked';
  end if;

  update public.profiles
  set is_blocked = blocked,
      blocked_at = case when blocked then now() else null end
  where id = target;
end;
$$;

revoke execute on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;
revoke execute on function public.admin_set_blocked(uuid, boolean) from public, anon;
grant execute on function public.admin_set_blocked(uuid, boolean) to authenticated;

-- =========================================
-- 4. TRIGGER FUNCTIONS + TRIGGERS
-- =========================================

-- Signup -> profile (role can only be 'user' or 'scholar', never 'admin').
-- A scholar also gets an EMPTY scholar_profiles row (specialty is null until the form is saved).
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    case when new.raw_user_meta_data->>'role' = 'scholar' then 'scholar' else 'user' end
  );

  if new.raw_user_meta_data->>'role' = 'scholar' then
    insert into public.scholar_profiles (id) values (new.id);
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- BEFORE a question is saved: server-controlled fields are forced (browser values ignored)
create or replace function public.questions_before_insert()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.status := 'pending';
  new.answered_at := null;
  new.answer := null;
  new.created_at := now();
  new.last_message_at := now();
  new.last_message_preview := null;
  new.last_sender_id := null;
  new.user_last_read_at := null;
  new.scholar_last_read_at := null;
  return new;
end;
$$;

create trigger questions_before_insert
  before insert on public.questions
  for each row execute function public.questions_before_insert();

-- AFTER a question is saved: the question text becomes the first message
create or replace function public.handle_new_question()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.messages (question_id, sender_id, body, created_at)
  values (new.id, new.user_id, new.body, new.created_at);
  return new;
end;
$$;

create trigger on_question_created
  after insert on public.questions
  for each row execute function public.handle_new_question();

-- AFTER a message is saved: update preview/time, and reopen an answered chat
-- when the ASKER writes again
create or replace function public.handle_new_message()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.questions
  set last_message_at = new.created_at,
      last_message_preview = left(new.body, 100),
      last_sender_id = new.sender_id,
      status = case
        when status = 'answered' and new.sender_id = user_id then 'pending'
        else status end,
      answered_at = case
        when status = 'answered' and new.sender_id = user_id then null
        else answered_at end
  where id = new.question_id;
  return new;
end;
$$;

create trigger on_message_created
  after insert on public.messages
  for each row execute function public.handle_new_message();

-- =========================================
-- 5. ROW LEVEL SECURITY
-- =========================================
alter table public.profiles enable row level security;
alter table public.scholar_profiles enable row level security;
alter table public.certificates enable row level security;
alter table public.questions enable row level security;
alter table public.messages enable row level security;

-- ---- profiles (select only; no update policy yet, see TO-DO) ----
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Admin can view all profiles"
  on public.profiles for select
  using (public.is_admin());

create policy "Public can view approved scholar names"
  on public.profiles for select
  using (exists (
    select 1 from public.scholar_profiles sp
    where sp.id = profiles.id and sp.status = 'approved'
  ));

create policy "Chat partners can view each other"
  on public.profiles for select
  using (public.shares_conversation_with(id));

-- Overlaps the four policies above; harmless, can be removed later
create policy "View profiles"
  on public.profiles for select
  using (
    auth.uid() = id
    or public.is_admin()
    or exists (
      select 1 from public.scholar_profiles s
      where s.id = profiles.id and s.status = 'approved'
    )
  );

-- ---- scholar_profiles ----
create policy "View scholar profiles"
  on public.scholar_profiles for select
  using (status = 'approved' or auth.uid() = id or public.is_admin());

create policy "Scholars can view own scholar profile"
  on public.scholar_profiles for select
  using (auth.uid() = id);

create policy "Admin can view all scholar profiles"
  on public.scholar_profiles for select
  using (public.is_admin());

create policy "Scholars can create own scholar profile"
  on public.scholar_profiles for insert
  with check (
    auth.uid() = id
    and status = 'pending'
    and exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'scholar'
    )
  );

create policy "Scholars can update own scholar profile"
  on public.scholar_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and status = 'pending');

create policy "Admin can update scholar profiles"
  on public.scholar_profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- ---- certificates ----
create policy "View own certificates or admin"
  on public.certificates for select
  using (auth.uid() = scholar_id or public.is_admin());

create policy "Scholars add own certificates"
  on public.certificates for insert
  with check (
    auth.uid() = scholar_id
    and exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'scholar'
    )
  );

create policy "Scholars delete own certificates"
  on public.certificates for delete
  using (auth.uid() = scholar_id);

-- ---- questions ----
create policy "View own questions"
  on public.questions for select
  using (auth.uid() = user_id or auth.uid() = scholar_id or public.is_admin());

create policy "Ask a question"
  on public.questions for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and auth.uid() <> scholar_id
    and exists (
      select 1 from public.scholar_profiles s
      where s.id = questions.scholar_id and s.status = 'approved'
    )
  );

create policy "Blocked users cannot ask"
  on public.questions as restrictive for insert
  to authenticated
  with check (not public.is_blocked());

create policy "Scholars can update status of their questions"
  on public.questions for update
  using (auth.uid() = scholar_id)
  with check (auth.uid() = scholar_id and status in ('pending', 'answered'));

-- ---- messages (no update/delete policy = permanent) ----
create policy "Participants and admin can read messages"
  on public.messages for select
  using (public.is_question_participant(question_id) or public.is_admin());

create policy "Participants can send messages"
  on public.messages for insert
  with check (sender_id = auth.uid() and public.is_question_participant(question_id));

create policy "Blocked users cannot send messages"
  on public.messages as restrictive for insert
  to authenticated
  with check (not public.is_blocked());

-- =========================================
-- 6. COLUMN GRANTS (who may update which columns)
-- =========================================
-- Users may only change their own NAME (never role / is_blocked)
revoke update on public.profiles from authenticated, anon;
grant update (full_name) on public.profiles to authenticated;

-- Only status + answered_at can be changed on a question (read-times go through
-- mark_conversation_read)
revoke update on public.questions from authenticated;
grant update (status, answered_at) on public.questions to authenticated;

-- =========================================
-- 7. STORAGE: private "certificates" bucket
-- =========================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'certificates', 'certificates', false, 5242880,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "Certificate files: upload own"
  on storage.objects for insert
  with check (
    bucket_id = 'certificates'
    and (storage.foldername(name))[1] = (auth.uid())::text
  );

create policy "Certificate files: view own or admin"
  on storage.objects for select
  using (
    bucket_id = 'certificates'
    and ((storage.foldername(name))[1] = (auth.uid())::text or public.is_admin())
  );

create policy "Certificate files: delete own"
  on storage.objects for delete
  using (
    bucket_id = 'certificates'
    and (storage.foldername(name))[1] = (auth.uid())::text
  );

-- =========================================
-- 8. REALTIME (live messages)
-- =========================================
alter publication supabase_realtime add table public.messages;

-- =========================================
-- 9. AFTER REBUILDING
-- =========================================
-- Create the admin by hand: sign up normally, then run
--   update public.profiles set role = 'admin' where id = '<that user id>';
-- In Supabase Auth settings: Confirm email ON, Site URL + Redirect URLs, as in PROJECT PROGRESS.
-- 10. PROFILE AVATARS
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