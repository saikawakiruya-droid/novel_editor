# SQL コマンドリファレンス

このプロジェクトで使用したSQLコマンド・オプション・機能の記録。

---

## テーブル定義

### `create table if not exists`

```sql
create table if not exists テーブル名 (
  列名  型  制約,
  ...
);
```

| 部分 | 意味 |
|---|---|
| `create table` | テーブルを新規作成する |
| `if not exists` | 同名テーブルが既にある場合はエラーを出さずスキップ |

---

## 列の型

| 型 | 意味 | 使用例 |
|---|---|---|
| `text` | 可変長文字列（長さ制限なし） | タイトル・本文・ID |
| `integer` | 整数 | 順序インデックス・範囲位置 |
| `float` | 浮動小数点数 | 付箋のX/Y座標 |
| `boolean` | true / false | アーカイブフラグ |
| `uuid` | UUID形式の文字列（Supabase Authのユーザーに使われる） | user_id |
| `timestamptz` | タイムゾーン付き日時 | 作成日時・更新日時 |

---

## 列の制約

| 制約 | 意味 | 使用例 |
|---|---|---|
| `primary key` | 主キー（一意・NULLなし） | `id text primary key` |
| `not null` | NULL禁止 | `title text not null` |
| `default 値` | 値が省略されたときのデフォルト | `default now()` / `default false` |
| `check (条件)` | 挿入・更新時に条件を検証 | `check (type in ('a','b','c'))` |
| `references 他テーブル(列)` | 外部キー（参照整合性） | `references projects(id)` |
| `on delete cascade` | 参照先が削除されたら自分も削除 | 子レコードを連鎖削除したい場合 |
| `on delete set null` | 参照先が削除されたらNULLにする | 親が消えても子は残したい場合 |

---

## 外部キー（references）

```sql
user_id  uuid  not null  references auth.users(id)  on delete cascade
```

- `auth.users` はSupabaseが管理する認証ユーザーテーブル
- `on delete cascade` で、ユーザーが削除されると関連データもすべて削除される

---

## RLS（Row Level Security）

### 有効化

```sql
alter table テーブル名 enable row level security;
```

- RLSを有効にすると、ポリシーがない限りすべてのアクセスが**拒否**される
- ポリシーを追加することで「誰が何をできるか」を細かく制御できる

---

### ポリシー作成

```sql
create policy "ポリシー名" on テーブル名
  for all using (条件式);
```

| 部分 | 意味 |
|---|---|
| `for all` | SELECT / INSERT / UPDATE / DELETE すべてに適用。個別に指定する場合は `for select` 等 |
| `using (条件式)` | この条件がtrueの行だけ操作できる |
| `auth.uid()` | 現在ログイン中のユーザーのUUID（Supabase提供の関数） |

**自分のデータだけ操作できるポリシーの例：**

```sql
create policy "projects: 自分のみ" on projects
  for all using (auth.uid() = user_id);
```

**サブクエリで間接的に所有者を確認する例（子テーブル）：**

```sql
create policy "scenes: 自分のプロジェクトのみ" on scenes
  for all using (
    exists (
      select 1 from projects
      where projects.id = scenes.project_id
        and projects.user_id = auth.uid()
    )
  );
```

- `exists (select 1 ...)` は、サブクエリが1件でも返せば true になる
- 直接 `user_id` を持たないテーブルで所有者チェックするときに使う

---

## その他の関数・式

| 関数・式 | 意味 |
|---|---|
| `now()` | 現在の日時（timestamptz） |
| `auth.uid()` | ログイン中ユーザーのUUID（Supabase Auth） |
| `exists (サブクエリ)` | サブクエリが1件以上返せばtrue |
| `select 1` | 存在確認のためだけのSELECT（値は何でもよい） |

---

## 使用ファイル

| ファイル | 内容 |
|---|---|
| `supabase/migrations/001_initial_schema.sql` | 初期テーブル定義 + RLSポリシー |
