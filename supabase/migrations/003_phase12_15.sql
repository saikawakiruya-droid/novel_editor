-- =============================================
-- novel_editor Phase 12-15 追加テーブル
-- Supabase SQL Editor で実行してください
-- =============================================

-- =============================================
-- タスク管理（Phase 12）
-- =============================================
create table if not exists project_tasks (
  id              text primary key,
  project_id      text not null references projects(id) on delete cascade,
  title           text not null default '新しいタスク',
  status          text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  deadline        text,
  plot_block_id   text references plot_blocks(id) on delete set null,
  scene_id        text references scenes(id) on delete set null,
  note            text,
  order_index     integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table project_tasks enable row level security;

create policy "project_tasks: 自分のプロジェクトのみ" on project_tasks
  for all using (
    exists (
      select 1 from projects
      where projects.id = project_tasks.project_id
        and projects.user_id = auth.uid()
    )
  );

-- =============================================
-- 文章中メモ（Phase 13）
-- =============================================
create table if not exists block_memos (
  id              text primary key,
  project_id      text not null references projects(id) on delete cascade,
  text_block_id   text not null references text_blocks(id) on delete cascade,
  range_start     integer not null default 0,
  range_end       integer not null default 0,
  content         text not null default '',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table block_memos enable row level security;

create policy "block_memos: 自分のプロジェクトのみ" on block_memos
  for all using (
    exists (
      select 1 from projects
      where projects.id = block_memos.project_id
        and projects.user_id = auth.uid()
    )
  );

-- =============================================
-- 用語集（Phase 13）
-- =============================================
create table if not exists glossary_terms (
  id              text primary key,
  project_id      text not null references projects(id) on delete cascade,
  term            text not null,
  definition      text not null default '',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table glossary_terms enable row level security;

create policy "glossary_terms: 自分のプロジェクトのみ" on glossary_terms
  for all using (
    exists (
      select 1 from projects
      where projects.id = glossary_terms.project_id
        and projects.user_id = auth.uid()
    )
  );

-- =============================================
-- プロジェクトメンバー（Phase 14）
-- =============================================
create table if not exists project_members (
  id              text primary key,
  project_id      text not null references projects(id) on delete cascade,
  user_id         uuid,
  email           text not null,
  role            text not null default 'editor' check (role in ('admin', 'editor', 'viewer')),
  joined_at       timestamptz not null default now()
);

alter table project_members enable row level security;

-- オーナーは全操作可能
create policy "project_members: オーナーは全操作" on project_members
  for all using (
    exists (
      select 1 from projects
      where projects.id = project_members.project_id
        and projects.user_id = auth.uid()
    )
  );

-- メンバー本人は自分のレコードを閲覧可能
create policy "project_members: 自分のレコードを閲覧" on project_members
  for select using (
    email = (select email from auth.users where id = auth.uid())
    or user_id = auth.uid()
  );

-- =============================================
-- ブロックコメント（Phase 14）
-- =============================================
create table if not exists block_comments (
  id              text primary key,
  project_id      text not null references projects(id) on delete cascade,
  text_block_id   text references text_blocks(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,
  author_email    text not null,
  content         text not null,
  is_resolved     boolean not null default false,
  created_at      timestamptz not null default now()
);

alter table block_comments enable row level security;

-- プロジェクトオーナーまたはメンバーが操作可能
create policy "block_comments: オーナーまたはメンバー" on block_comments
  for all using (
    exists (
      select 1 from projects
      where projects.id = block_comments.project_id
        and projects.user_id = auth.uid()
    )
    or exists (
      select 1 from project_members
      where project_members.project_id = block_comments.project_id
        and (project_members.user_id = auth.uid()
          or project_members.email = (select email from auth.users where id = auth.uid()))
    )
  );
