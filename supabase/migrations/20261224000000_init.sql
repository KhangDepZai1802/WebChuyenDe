-- Hồ sơ và lần chơi. Mọi số khác (huy chương tốt nhất, gian tới lượt, xếp hạng) đều tính ra từ hai bảng này.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null check (role in ('student', 'teacher')),
  username text not null unique,
  display_name text not null check (char_length(display_name) between 1 and 60),
  created_at timestamptz not null default now()
);
create unique index one_teacher on public.profiles (role) where role = 'teacher';

create table public.plays (
  id uuid primary key,
  student_id uuid not null references public.profiles on delete cascade,
  game smallint not null check (game between 1 and 11),
  medals smallint not null check (medals between 0 and 3),
  stats jsonb not null default '{}' check (octet_length(stats::text) <= 8000),
  finished_at timestamptz not null default now()
);
create index plays_by_student on public.plays (student_id, game);

-- Hồ sơ đi theo tài khoản đăng nhập. Vai trò và tên hiển thị lấy từ raw_app_meta_data, phần chỉ máy chủ sửa được;
-- raw_user_meta_data thì học sinh tự sửa được nên không dùng. Tài khoản không có vai trò thì không có hồ sơ.
create function public.sync_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_role text := new.raw_app_meta_data ->> 'role';
  v_username text := split_part(new.email, '@', 1);
begin
  if v_role is null then return null; end if;
  insert into public.profiles (id, role, username, display_name)
  values (new.id, v_role, v_username, coalesce(nullif(trim(new.raw_app_meta_data ->> 'display_name'), ''), v_username))
  on conflict (id) do update
    set role = excluded.role, username = excluded.username, display_name = excluded.display_name;
  return null;
end $$;

create trigger sync_profile after insert or update of email, raw_app_meta_data on auth.users
  for each row execute function public.sync_profile();

create function public.is_teacher() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'teacher')
$$;

alter table public.profiles enable row level security;
alter table public.plays enable row level security;

create policy "xem hồ sơ của mình, giáo viên xem cả lớp" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_teacher()));
create policy "xem lần chơi của mình, giáo viên xem cả lớp" on public.plays for select to authenticated
  using (student_id = (select auth.uid()) or (select public.is_teacher()));

-- Đường duy nhất để ghi một lần chơi.
create function public.finish_game(p_id uuid, p_game int, p_medals int, p_stats jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_me uuid := auth.uid();
  v_owner uuid;
  v_next int;
begin
  if not exists (select 1 from public.profiles where id = v_me and role = 'student') then return 'forbidden'; end if;
  -- hai máy cùng tài khoản gửi cùng lúc thì xếp hàng
  perform pg_advisory_xact_lock(hashtextextended(v_me::text, 0));

  select student_id into v_owner from public.plays where id = p_id;
  if v_owner = v_me then return 'duplicate'; end if;
  if v_owner is not null then return 'forbidden'; end if;

  select min(g) into v_next from generate_series(1, 11) g
    where not exists (select 1 from public.plays where student_id = v_me and game = g);
  if v_next is not null and p_game is distinct from v_next then return 'wrong_order'; end if;

  insert into public.plays (id, student_id, game, medals, stats)
  values (p_id, v_me, p_game, p_medals, coalesce(p_stats, '{}'));
  return 'saved';
end $$;

-- security_invoker: view này vẫn theo phân quyền của người đang đọc.
create view public.leaderboard with (security_invoker = on) as
  with best as (
    select student_id, game, max(medals) as medals, count(*) as plays, max(finished_at) as last_at
    from public.plays group by student_id, game
  )
  select p.id, p.display_name as name, p.username,
    coalesce(sum(b.medals), 0)::int as total,
    count(b.game)::int as done,
    coalesce(sum(b.plays), 0)::int as plays,
    max(b.last_at) as last_at,
    coalesce(jsonb_object_agg(b.game, b.medals) filter (where b.game is not null), '{}') as best
  from public.profiles p left join best b on b.student_id = p.id
  where p.role = 'student'
  group by p.id;

-- Quyền: chỉ mở đúng những gì cần.
revoke all on public.profiles, public.plays, public.leaderboard from anon, authenticated;
grant select on public.profiles, public.plays, public.leaderboard to authenticated;
grant all on public.profiles, public.plays, public.leaderboard to service_role;
revoke execute on function public.sync_profile(), public.is_teacher(), public.finish_game(uuid, int, int, jsonb) from public, anon, authenticated;
grant execute on function public.is_teacher(), public.finish_game(uuid, int, int, jsonb) to authenticated;
