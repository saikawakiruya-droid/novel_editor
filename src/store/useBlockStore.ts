import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TextBlock, Scene } from '../types'
import { generateId } from '../lib/id'

interface BlockState {
  scenes: Scene[]
  blocks: TextBlock[]
  visibleSceneIds: string[] | null  // null = 全シーン表示
  viewMode: 'edit' | 'summary'

  // Scene
  addScene: (projectId: string, title?: string) => string
  updateScene: (id: string, updates: Partial<Scene>) => void
  archiveScene: (id: string) => void
  reorderScenes: (projectId: string, orderedIds: string[]) => void

  // Block
  addBlock: (projectId: string, sceneId?: string | null) => string
  updateBlock: (id: string, updates: Partial<TextBlock>) => void
  archiveBlock: (id: string) => void
  reorderBlocks: (projectId: string, orderedIds: string[]) => void

  // View
  toggleSceneVisibility: (sceneId: string) => void
  showAllScenes: () => void
  setViewMode: (mode: 'edit' | 'summary') => void

  // Selectors
  getScenes: (projectId: string) => Scene[]
  getBlocks: (projectId: string) => TextBlock[]
  getVisibleBlocks: (projectId: string) => TextBlock[]
}

export const useBlockStore = create<BlockState>()(
  persist(
    (set, get) => ({
      scenes: [],
      blocks: [],
      visibleSceneIds: null,
      viewMode: 'edit',

      addScene: (projectId, title) => {
        const id = generateId()
        const existing = get().scenes.filter(s => s.project_id === projectId && !s.is_archived)
        set(state => ({
          scenes: [...state.scenes, {
            id,
            project_id: projectId,
            title: title ?? `シーン ${existing.length + 1}`,
            order_index: existing.length,
            color: null,
            is_archived: false,
            created_at: new Date().toISOString(),
          }],
        }))
        return id
      },

      updateScene: (id, updates) => {
        set(state => ({
          scenes: state.scenes.map(s => s.id === id ? { ...s, ...updates } : s),
        }))
      },

      archiveScene: (id) => {
        set(state => ({
          scenes: state.scenes.map(s => s.id === id ? { ...s, is_archived: true } : s),
        }))
      },

      reorderScenes: (projectId, orderedIds) => {
        set(state => ({
          scenes: state.scenes.map(s => {
            if (s.project_id !== projectId) return s
            const idx = orderedIds.indexOf(s.id)
            return idx >= 0 ? { ...s, order_index: idx } : s
          }),
        }))
      },

      addBlock: (projectId, sceneId) => {
        const id = generateId()
        const existing = get().blocks.filter(b => b.project_id === projectId && !b.is_archived)
        const now = new Date().toISOString()
        set(state => ({
          blocks: [...state.blocks, {
            id,
            project_id: projectId,
            scene_id: sceneId ?? null,
            content: '',
            order_index: existing.length,
            chronological_time: null,
            is_archived: false,
            created_at: now,
            updated_at: now,
          }],
        }))
        return id
      },

      updateBlock: (id, updates) => {
        set(state => ({
          blocks: state.blocks.map(b =>
            b.id === id ? { ...b, ...updates, updated_at: new Date().toISOString() } : b
          ),
        }))
      },

      archiveBlock: (id) => {
        set(state => ({
          blocks: state.blocks.map(b => b.id === id ? { ...b, is_archived: true } : b),
        }))
      },

      reorderBlocks: (projectId, orderedIds) => {
        set(state => ({
          blocks: state.blocks.map(b => {
            if (b.project_id !== projectId) return b
            const idx = orderedIds.indexOf(b.id)
            return idx >= 0 ? { ...b, order_index: idx } : b
          }),
        }))
      },

      toggleSceneVisibility: (sceneId) => {
        set(state => {
          const current = state.visibleSceneIds
          if (current === null) {
            // 全表示 → このシーンだけ非表示（= 他を全部追加）
            const allSceneIds = state.scenes
              .filter(s => !s.is_archived)
              .map(s => s.id)
              .filter(id => id !== sceneId)
            return { visibleSceneIds: allSceneIds }
          }
          const has = current.includes(sceneId)
          const next = has ? current.filter(id => id !== sceneId) : [...current, sceneId]
          return { visibleSceneIds: next }
        })
      },

      showAllScenes: () => set({ visibleSceneIds: null }),

      setViewMode: (mode) => set({ viewMode: mode }),

      getScenes: (projectId) =>
        get().scenes
          .filter(s => s.project_id === projectId && !s.is_archived)
          .sort((a, b) => a.order_index - b.order_index),

      getBlocks: (projectId) =>
        get().blocks
          .filter(b => b.project_id === projectId && !b.is_archived)
          .sort((a, b) => a.order_index - b.order_index),

      getVisibleBlocks: (projectId) => {
        const { visibleSceneIds } = get()
        const blocks = get().getBlocks(projectId)
        if (visibleSceneIds === null) return blocks
        return blocks.filter(b =>
          b.scene_id === null || visibleSceneIds.includes(b.scene_id)
        )
      },
    }),
    { name: 'novel_editor_blocks' }
  )
)
