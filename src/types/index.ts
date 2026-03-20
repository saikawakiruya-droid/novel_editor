// ==================== 共通 ====================

export type ImageCategory = 'character' | 'landscape' | 'building' | 'other'
export type SharedResourceType = 'worldbuilding' | 'characters' | 'storyline'
export type ViewMode = 'text' | 'plot' | 'compare' | 'draft' | 'info' | 'character' | 'image' | 'task' | 'glossary' | 'collab' | 'print'
export type TaskStatus = 'todo' | 'doing' | 'done'

// ==================== 付箋 ====================

export type StickyNote = {
  id: string
  group_id: string | null
  title: string | null
  content: string
  pos_x: number
  pos_y: number
  color: string
  is_archived: boolean
  created_at: string
  updated_at: string
}

export type StickyGroup = {
  id: string
  title: string | null
  pos_x: number
  pos_y: number
  created_at: string
}

// ==================== プロジェクト ====================

export type Project = {
  id: string
  title: string
  synopsis: string | null
  theme: string | null
  deadline: string | null
  author: string | null
  origin_sticky_id: string | null
  is_archived: boolean
  created_at: string
  updated_at: string
}

export type SharedResource = {
  id: string
  project_id: string
  type: SharedResourceType
  content: string
  updated_at: string
}

// ==================== シーン ====================

export type Scene = {
  id: string
  project_id: string
  title: string
  order_index: number
  color: string | null
  is_archived: boolean
  created_at: string
}

// ==================== ブロック ====================

export type TextBlock = {
  id: string
  project_id: string
  scene_id: string | null
  content: string
  order_index: number
  chronological_time: string | null
  is_archived: boolean
  created_at: string
  updated_at: string
}

export type PlotBlock = {
  id: string
  project_id: string
  title: string | null
  content: string
  order_index: number
  image_id: string | null
  is_archived: boolean
  created_at: string
  updated_at: string
}

export type BlockPlotLink = {
  id: string
  text_block_id: string
  plot_block_id: string
  text_range_start: number | null
  text_range_end: number | null
  plot_range_start: number | null
  plot_range_end: number | null
  created_at: string
}

// ==================== 草稿 ====================

export type DraftBlock = {
  id: string
  text_block_id: string
  version: number
  content: string
  range_start: number | null
  range_end: number | null
  is_active: boolean
  note: string | null
  created_at: string
}

// ==================== キャラクター ====================

export type Character = {
  id: string
  project_id: string
  name: string
  description: string | null
  color: string
  image_id: string | null
  is_archived: boolean
  created_at: string
}

export type DialogueTag = {
  id: string
  text_block_id: string
  character_id: string
  range_start: number
  range_end: number
  created_at: string
}

// ==================== 画像 ====================

export type Image = {
  id: string
  project_id: string
  storage_path: string
  url: string
  category: ImageCategory
  caption: string | null
  created_at: string
}

// ==================== タスク ====================

export type ProjectTask = {
  id: string
  project_id: string
  title: string
  status: TaskStatus
  deadline: string | null
  plot_block_id: string | null
  scene_id: string | null
  note: string | null
  order_index: number
  created_at: string
  updated_at: string
}

// ==================== 共同執筆 ====================

export type MemberRole = 'admin' | 'editor' | 'viewer'

export type ProjectMember = {
  id: string
  project_id: string
  user_id: string
  email: string
  role: MemberRole
  joined_at: string
}

export type BlockComment = {
  id: string
  project_id: string
  text_block_id: string | null
  user_id: string
  author_email: string
  content: string
  is_resolved: boolean
  created_at: string
}

// ==================== メモ・用語集 ====================

export type BlockMemo = {
  id: string
  project_id: string
  text_block_id: string
  range_start: number
  range_end: number
  content: string
  created_at: string
  updated_at: string
}

export type GlossaryTerm = {
  id: string
  project_id: string
  term: string
  definition: string
  created_at: string
  updated_at: string
}

// ==================== ビュー ====================

export type SavedView = {
  id: string
  project_id: string
  name: string
  filter_scene_ids: string[]
  view_mode: ViewMode
  created_at: string
}
