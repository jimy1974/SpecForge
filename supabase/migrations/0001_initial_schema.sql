-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLE: profiles
-- Extends Supabase auth.users with display info
-- ============================================================
create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text not null,
  display_name text,
  avatar_url   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ============================================================
-- TABLE: sessions
-- One session = one idea submission + one debate + one blueprint
-- ============================================================
create table public.sessions (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  title       text not null,
  idea_text   text not null,
  status      text not null default 'pending'
              check (status in ('pending','debating','synthesizing','complete','error')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index sessions_user_id_idx on public.sessions(user_id);
create index sessions_status_idx  on public.sessions(status);

-- ============================================================
-- TABLE: debate_turns
-- Each row is one agent's single turn during the debate
-- ============================================================
create table public.debate_turns (
  id           uuid primary key default uuid_generate_v4(),
  session_id   uuid not null references public.sessions(id) on delete cascade,
  round_number int  not null check (round_number between 1 and 3),
  turn_number  int  not null check (turn_number between 1 and 4),
  agent_role   text not null
               check (agent_role in ('pm','architect','ux','db')),
  content      text not null,
  vote         text
               check (vote in ('agree','disagree','abstain') or vote is null),
  created_at   timestamptz not null default now()
);

create index debate_turns_session_id_idx on public.debate_turns(session_id);
create index debate_turns_round_turn_idx on public.debate_turns(session_id, round_number, turn_number);

-- ============================================================
-- TABLE: blueprints
-- One blueprint per session (1:1). Created during synthesis.
-- ============================================================
create table public.blueprints (
  id               uuid primary key default uuid_generate_v4(),
  session_id       uuid not null unique references public.sessions(id) on delete cascade,
  markdown_content text,
  json_content     jsonb,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index blueprints_session_id_idx on public.blueprints(session_id);

-- ============================================================
-- TRIGGERS: auto-update updated_at
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger sessions_updated_at
  before update on public.sessions
  for each row execute function public.handle_updated_at();

create trigger blueprints_updated_at
  before update on public.blueprints
  for each row execute function public.handle_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles      enable row level security;
alter table public.sessions      enable row level security;
alter table public.debate_turns  enable row level security;
alter table public.blueprints    enable row level security;

-- profiles: users can read/update their own
create policy "profiles: own row"
  on public.profiles for all
  using (auth.uid() = id);

-- sessions: users can CRUD their own sessions
create policy "sessions: own rows"
  on public.sessions for all
  using (auth.uid() = user_id);

-- debate_turns: read own session's turns
create policy "debate_turns: read own"
  on public.debate_turns for select
  using (
    exists (
      select 1 from public.sessions s
      where s.id = debate_turns.session_id
      and s.user_id = auth.uid()
    )
  );

-- debate_turns: insert bypasses RLS at API layer via service role
create policy "debate_turns: service role insert"
  on public.debate_turns for insert
  with check (true);

-- blueprints: read own session's blueprint
create policy "blueprints: read own"
  on public.blueprints for select
  using (
    exists (
      select 1 from public.sessions s
      where s.id = blueprints.session_id
      and s.user_id = auth.uid()
    )
  );

create policy "blueprints: service role insert"
  on public.blueprints for insert
  with check (true);

create policy "blueprints: service role update"
  on public.blueprints for update
  using (true);
