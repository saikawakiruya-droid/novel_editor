# データ構造設計 v1.0

---

## エンティティ一覧

| エンティティ | 概要 |
|---|---|
| User | アカウント（Supabase Auth） |
| StickyNote | ダッシュボードの付箋 |
| StickyGroup | 付箋のグループ |
| Project | 作品プロジェクト |
| SharedResource | 共有リソース（世界観・登場人物・ストーリーライン） |
| Scene | シーン（ブロックの分類単位） |
| TextBlock | 本文ブロック |
| PlotBlock | プロットブロック |
| BlockPlotLink | 本文ブロックとプロットブロックの対応 |
| DraftBlock | 草稿ブロック（バージョン） |
| Character | キャラクター |
| DialogueTag | 会話文へのキャラクター紐付け |
| Image | アップロード画像 |
| View | 保存済み表示設定 |

---

## 型定義

### User
```typescript
type User = {
  id: string               // Supabase Auth UID
  email: string
  display_name: string
  created_at: string
}
```

---

### StickyNote（付箋）
```typescript
type StickyNote = {
  id: string
  user_id: string
  group_id: string | null    // グループ未所属はnull
  title: string | null
  content: string            // Markdownで階層構造を表現
  pos_x: number              // ダッシュボード上のX座標
  pos_y: number              // ダッシュボード上のY座標
  color: string              // 付箋の色
  is_archived: boolean
  created_at: string
  updated_at: string
}
```

### StickyGroup（付箋グループ）
```typescript
type StickyGroup = {
  id: string
  user_id: string
  title: string | null
  pos_x: number
  pos_y: number
  created_at: string
}
```

---

### Project（プロジェクト）
```typescript
type Project = {
  id: string
  user_id: string
  title: string
  synopsis: string | null      // あらすじ
  theme: string | null         // テーマ
  deadline: string | null      // 締め切り（ISO日付）
  author: string | null        // 作者名
  origin_sticky_id: string | null  // 昇格元の付箋ID
  is_archived: boolean
  created_at: string
  updated_at: string
}
```

### SharedResource（共有リソース）
```typescript
type SharedResourceType = 'worldbuilding' | 'characters' | 'storyline'

type SharedResource = {
  id: string
  project_id: string
  type: SharedResourceType
  content: string
  updated_at: string
}
```

---

### Scene（シーン）
```typescript
type Scene = {
  id: string
  project_id: string
  title: string
  order_index: number
  color: string | null         // フィルタ表示用の色
  is_archived: boolean
  created_at: string
}
```

---

### TextBlock（本文ブロック）
```typescript
type TextBlock = {
  id: string
  project_id: string
  scene_id: string | null       // シーン未割当もあり
  content: string
  order_index: number           // ストーリー順の並び順
  chronological_time: string | null  // 作中日時（自由入力 例: "3日目の朝"）
  is_archived: boolean
  created_at: string
  updated_at: string
}
```

---

### PlotBlock（プロットブロック）
```typescript
type PlotBlock = {
  id: string
  project_id: string
  title: string | null
  content: string
  order_index: number
  image_id: string | null      // アイコン画像
  is_archived: boolean
  created_at: string
  updated_at: string
}
```

### BlockPlotLink（本文↔プロット対応）
```typescript
// プロットブロック全体 ↔ 本文ブロック全体を対応付け
// 部分対応は content の範囲インデックスで表現
type BlockPlotLink = {
  id: string
  text_block_id: string
  plot_block_id: string
  // 本文側の対応範囲（null = ブロック全体）
  text_range_start: number | null
  text_range_end: number | null
  // プロット側の対応範囲（null = ブロック全体）
  plot_range_start: number | null
  plot_range_end: number | null
  created_at: string
}
```

---

### DraftBlock（草稿・バージョン）
```typescript
type DraftBlock = {
  id: string
  text_block_id: string        // 対象の本文ブロック
  version: number              // バージョン番号（1, 2, 3...）
  content: string              // 草稿内容
  range_start: number | null   // 元ブロック内の対象範囲
  range_end: number | null
  is_active: boolean           // 現在採用中のバージョン
  note: string | null          // メモ（「大幅改稿」等）
  created_at: string
}
```

---

### Character（キャラクター）
```typescript
type Character = {
  id: string
  project_id: string
  name: string
  description: string | null
  color: string                // ハイライト色（hex）
  image_id: string | null      // アイコン画像
  is_archived: boolean
  created_at: string
}
```

### DialogueTag（会話文タグ）
```typescript
// 本文中の「（田中）」表記をパースして生成・または手動紐付け
type DialogueTag = {
  id: string
  text_block_id: string
  character_id: string
  range_start: number          // ブロック内の会話文開始位置
  range_end: number            // ブロック内の会話文終了位置
  created_at: string
}
```

---

### Image（画像）
```typescript
type ImageCategory = 'character' | 'landscape' | 'building' | 'other'

type Image = {
  id: string
  project_id: string
  storage_path: string         // Supabase Storageのパス（Phase9以降）
  url: string                  // 表示用URL（Phase1-8はIndexedDB由来）
  category: ImageCategory
  caption: string | null
  created_at: string
}
```

---

### View（保存済み表示設定）
```typescript
type View = {
  id: string
  project_id: string
  name: string
  filter_scene_ids: string[]   // 表示するシーンのIDリスト
  view_mode: 'text' | 'plot' | 'compare' | 'draft'
  created_at: string
}
```

---

## リレーション図

```
User
 └─ StickyNote ──── StickyGroup
 └─ Project
     ├─ SharedResource（worldbuilding / characters / storyline）
     ├─ Scene
     │   └─ TextBlock
     │        ├─ BlockPlotLink ──── PlotBlock
     │        ├─ DraftBlock
     │        └─ DialogueTag ────── Character
     ├─ PlotBlock
     │   └─ Image（アイコン）
     ├─ Character
     │   └─ Image（アイコン）
     ├─ Image
     └─ View
```

---

## フロントエンド状態管理（Zustand）の分割方針

| ストア | 管理する状態 |
|---|---|
| `useProjectStore` | プロジェクト一覧・選択中プロジェクト |
| `useBlockStore` | TextBlock・PlotBlock・並び順 |
| `useDraftStore` | DraftBlock・バージョン管理 |
| `useCharacterStore` | キャラクター・DialogueTag |
| `useStickyStore` | StickyNote・StickyGroup |
| `useViewStore` | 現在のビューモード・フィルタ状態 |
| `useImageStore` | 画像一覧 |

---

## ローカル永続化（Phase 1〜8）

Supabase接続前はブラウザの `localStorage` にJSONで保存。
ストア単位でシリアライズ・デシリアライズする。

```
localStorage keys:
  novel_editor_projects
  novel_editor_blocks
  novel_editor_plots
  novel_editor_drafts
  novel_editor_characters
  novel_editor_stickies
```

画像ファイルの実体は `IndexedDB` に保存（localStorageはサイズ制限あり）。
Phase 9 で Supabase Storage に移行。
