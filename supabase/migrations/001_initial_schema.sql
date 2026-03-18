-- =============================================
-- novel_editor 初期スキーマ
-- Supabase SQL Editor で実行してください
-- =============================================

-- =============================================
-- 付箋グループ
-- =============================================
create table if not exists sticky_groups (
  id          text primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text,
  pos_x       float not null default 0,
  pos_y       float not null default 0,
  created_at  timestamptz not null default now()
);

-- =============================================
-- 付箋
-- =============================================
create table if not exists sticky_notes (
  id          text primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  group_id    text references sticky_groups(id) on delete set null,
  title       text,
  content     text not null default '',
  pos_x       float not null default 0,
  pos_y       float not null default 0,
  color       text not null default '#fef08a',
  is_archived boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- =============================================
-- プロジェクト
-- =============================================
create table if not exists projects (
  id                 text primary key,
  user_id            uuid not null references auth.users(id) on delete cascade,
  title              text not null default '新規プロジェクト',
  synopsis           text,
  theme              text,
  deadline           text,
  author             text,
  origin_sticky_id   text,
  is_archived        boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- =============================================
-- 共有リソース（世界観・登場人物・ストーリーライン）
-- =============================================
create table if not exists shared_resources (
  id          text primary key,
  project_id  text not null references projects(id) on delete cascade,
  type        text not null check (type in ('worldbuilding', 'characters', 'storyline')),
  content     text not null default '',
  updated_at  timestamptz not null default now()
);

-- =============================================
-- シーン
-- =============================================
create table if not exists scenes (
  id          text primary key,
  project_id  text not null references projects(id) on delete cascade,
  title       text not null default '新規シーン',
  order_index integer not null default 0,
  color       text,
  is_archived boolean not null default false,
  created_at  timestamptz not null default now()
);

-- =============================================
-- 本文ブロック
-- =============================================
create table if not exists text_blocks (
  id                  text primary key,
  project_id          text not null references projects(id) on delete cascade,
  scene_id            text references scenes(id) on delete set null,
  content             text not null default '',
  order_index         integer not null default 0,
  chronological_time  text,
  is_archived         boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- =============================================
-- プロットブロック
-- =============================================
create table if not exists plot_blocks (
  id          text primary key,
  project_id  text not null references projects(id) on delete cascade,
  title       text,
  content     text not null default '',
  order_index integer not null default 0,
  image_id    text,
  is_archived boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- =============================================
-- 本文↔プロット対応
-- =============================================
create table if not exists block_plot_links (
  id                text primary key,
  text_block_id     text not null references text_blocks(id) on delete cascade,
  plot_block_id     text not null references plot_blocks(id) on delete cascade,
  text_range_start  integer,
  text_range_end    integer,
  plot_range_start  integer,
  plot_range_end    integer,
  created_at        timestamptz not null default now()
);

-- =============================================
-- 草稿・バージョン
-- =============================================
create table if not exists draft_blocks (
  id             text primary key,
  text_block_id  text not null references text_blocks(id) on delete cascade,
  version        integer not null default 1,
  content        text not null default '',
  range_start    integer,
  range_end      integer,
  is_active      boolean not null default false,
  note           text,
  created_at     timestamptz not null default now()
);

-- =============================================
-- キャラクター
-- =============================================
create table if not exists characters (
  id          text primary key,
  project_id  text not null references projects(id) on delete cascade,
  name        text not null default '',
  description text,
  color       text not null default '#3b82f6',
  image_id    text,
  is_archived boolean not null default false,
  created_at  timestamptz not null default now()
);

-- =============================================
-- 会話文タグ
-- =============================================
create table if not exists dialogue_tags (
  id             text primary key,
  text_block_id  text not null references text_blocks(id) on delete cascade,
  character_id   text not null references characters(id) on delete cascade,
  range_start    integer not null default 0,
  range_end      integer not null default 0,
  created_at     timestamptz not null default now()
);

-- =============================================
-- 画像
-- =============================================
create table if not exists images (
  id            text primary key,
  project_id    text not null references projects(id) on delete cascade,
  storage_path  text not null default '',
  url           text not null default '',
  category      text not null check (category in ('character', 'landscape', 'building', 'other')),
  caption       text,
  created_at    timestamptz not null default now()
);

-- =============================================
-- RLS（Row Level Security）有効化
-- =============================================
alter table sticky_groups     enable row level security;
alter table sticky_notes      enable row level security;
alter table projects          enable row level security;
alter table shared_resources  enable row level security;
alter table scenes            enable row level security;
alter table text_blocks       enable row level security;
alter table plot_blocks       enable row level security;
alter table block_plot_links  enable row level security;
alter table draft_blocks      enable row level security;
alter table characters        enable row level security;
alter table dialogue_tags     enable row level security;
alter table images            enable row level security;

-- =============================================
-- RLS ポリシー（自分のデータのみ操作可能）
-- =============================================

-- sticky_groups
create policy "sticky_groups: 自分のみ" on sticky_groups
  for all using (auth.uid() = user_id);

-- sticky_notes
create policy "sticky_notes: 自分のみ" on sticky_notes
  for all using (auth.uid() = user_id);

-- projects
create policy "projects: 自分のみ" on projects
  for all using (auth.uid() = user_id);

-- shared_resources（プロジェクト経由）
create policy "shared_resources: 自分のプロジェクトのみ" on shared_resources
  for all using (
    exists (
      select 1 from projects
      where projects.id = shared_resources.project_id
        and projects.user_id = auth.uid()
    )
  );

-- scenes
create policy "scenes: 自分のプロジェクトのみ" on scenes
  for all using (
    exists (
      select 1 from projects
      where projects.id = scenes.project_id
        and projects.user_id = auth.uid()
    )
  );

-- text_blocks
create policy "text_blocks: 自分のプロジェクトのみ" on text_blocks
  for all using (
    exists (
      select 1 from projects
      where projects.id = text_blocks.project_id
        and projects.user_id = auth.uid()
    )
  );

-- plot_blocks
create policy "plot_blocks: 自分のプロジェクトのみ" on plot_blocks
  for all using (
    exists (
      select 1 from projects
      where projects.id = plot_blocks.project_id
        and projects.user_id = auth.uid()
    )
  );

-- block_plot_links
create policy "block_plot_links: 自分のテキストブロックのみ" on block_plot_links
  for all using (
    exists (
      select 1 from text_blocks
      join projects on projects.id = text_blocks.project_id
      where text_blocks.id = block_plot_links.text_block_id
        and projects.user_id = auth.uid()
    )
  );

-- draft_blocks
create policy "draft_blocks: 自分のテキストブロックのみ" on draft_blocks
  for all using (
    exists (
      select 1 from text_blocks
      join projects on projects.id = text_blocks.project_id
      where text_blocks.id = draft_blocks.text_block_id
        and projects.user_id = auth.uid()
    )
  );

-- characters
create policy "characters: 自分のプロジェクトのみ" on characters
  for all using (
    exists (
      select 1 from projects
      where projects.id = characters.project_id
        and projects.user_id = auth.uid()
    )
  );

-- dialogue_tags
create policy "dialogue_tags: 自分のテキストブロックのみ" on dialogue_tags
  for all using (
    exists (
      select 1 from text_blocks
      join projects on projects.id = text_blocks.project_id
      where text_blocks.id = dialogue_tags.text_block_id
        and projects.user_id = auth.uid()
    )
  );

-- images
create policy "images: 自分のプロジェクトのみ" on images
  for all using (
    exists (
      select 1 from projects
      where projects.id = images.project_id
        and projects.user_id = auth.uid()
    )
  );
