-- DueMate's tables. Safe to run more than once.
--
-- They live in their own schema, not "public", so Supabase's automatic public API does not
-- expose them and nothing else in the project is touched. Only the backend reads them.

create schema if not exists duemate;

create table if not exists duemate.users (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  -- The unique constraint is also the email index.
  email text not null unique check (email = lower(email)),
  password_hash text not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists duemate.tasks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references duemate.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  subject text not null check (char_length(subject) between 1 and 60),
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  due_date date not null,
  status text not null default 'Pending' check (status in ('Pending', 'Done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_student_due_date_idx on duemate.tasks (student_id, due_date);

-- A second lock: with row level security on and no policies, only the tables' owner
-- (the role the backend connects as) can read or change anything.
alter table duemate.users enable row level security;
alter table duemate.tasks enable row level security;
