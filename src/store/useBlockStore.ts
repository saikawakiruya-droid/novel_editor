import { create } from 'zustand'
import type { TextBlock, Scene } from '../types'
import { generateId } from '../lib/id'
import { supabase } from '../lib/supabase'
import { logError } from '../lib/db'

interface BlockState {
  scenes: Scene[]
  blocks: TextBlock[]
  visibleSceneIds: string[] | null
  viewMode: 'edit' | 'summary'

  load: () => Promise<void>

  addScene: (projectId: string, title?: string) => string
  updateScene: (id: string, updates: Partial<Scene>) => void
  archiveScene: (id: string) => void
  reorderScenes: (projectId: string, orderedIds: string[]) => void

  addBlock: (projectId: string, sceneId?: string | null) => string
  updateBlock: (id: string, updates: Partial<TextBlock>) => void
  archiveBlock: (id: string) => void
  reorderBlocks: (projectId: string, orderedIds: string[]) => void

  toggleSceneVisibility: (sceneId: string) => void
  showAllScenes: () => void
  setViewMode: (mode: 'edit' | 'summary') => void

  getScenes: (projectId: string) => Scene[]
  getBlocks: (projectId: string) => TextBlock[]
  getVisibleBlocks: (projectId: string) => TextBlock[]
}

export const useBlockStore = create<BlockState>()((set, get) => ({
  scenes: [],
  blocks: [],
  visibleSceneIds: null,
  viewMode: 'edit',

  load: async () => {
    const [{ data: scenes }, { data: blocks }] = await Promise.all([
      supabase.from('scenes').select('*').eq('is_archived', false),
      supabase.from('text_blocks').select('*').eq('is_archived', false),
    ])
    set({
      scenes: (scenes ?? []) as Scene[],
      blocks: (blocks ?? []) as TextBlock[],
    })
  },

  addScene: (projectId, title) => {
    const id = generateId()
    const existing = get().scenes.filter(s => s.project_id === projectId && !s.is_archived)
    const scene: Scene = {
      id,
      project_id: projectId,
      title: title ?? `シーン ${existing.length + 1}`,
      order_index: existing.length,
      color: null,
      is_archived: false,
      created_at: new Date().toISOString(),
    }
    set(state => ({ scenes: [...state.scenes, scene] }))
    supabase.from('scenes').insert(scene)
      .then(({ error }) => { if (error) logError('addScene', error) })
    return id
  },

  updateScene: (id, updates) => {
    set(state => ({ scenes: state.scenes.map(s => s.id === id ? { ...s, ...updates } : s) }))
    supabase.from('scenes').update(updates).eq('id', id)
      .then(({ error }) => { if (error) logError('updateScene', error) })
  },

  archiveScene: (id) => {
    set(state => ({ scenes: state.scenes.map(s => s.id === id ? { ...s, is_archived: true } : s) }))
    supabase.from('scenes').update({ is_archived: true }).eq('id', id)
      .then(({ error }) => { if (error) logError('archiveScene', error) })
  },

  reorderScenes: (projectId, orderedIds) => {
    set(state => ({
      scenes: state.scenes.map(s => {
        if (s.project_id !== projectId) return s
        const idx = orderedIds.indexOf(s.id)
        return idx >= 0 ? { ...s, order_index: idx } : s
      }),
    }))
    Promise.all(
      orderedIds.map((id, idx) =>
        supabase.from('scenes').update({ order_index: idx }).eq('id', id)
      )
    ).then(results => {
      results.forEach(({ error }) => { if (error) logError('reorderScenes', error) })
    })
  },

  addBlock: (projectId, sceneId) => {
    const id = generateId()
    const existing = get().blocks.filter(b => b.project_id === projectId && !b.is_archived)
    const now = new Date().toISOString()
    const block: TextBlock = {
      id,
      project_id: projectId,
      scene_id: sceneId ?? null,
      content: '',
      order_index: existing.length,
      chronological_time: null,
      is_archived: false,
      created_at: now,
      updated_at: now,
    }
    set(state => ({ blocks: [...state.blocks, block] }))
    supabase.from('text_blocks').insert(block)
      .then(({ error }) => { if (error) logError('addBlock', error) })
    return id
  },

  updateBlock: (id, updates) => {
    const now = new Date().toISOString()
    set(state => ({
      blocks: state.blocks.map(b =>
        b.id === id ? { ...b, ...updates, updated_at: now } : b
      ),
    }))
    supabase.from('text_blocks').update({ ...updates, updated_at: now }).eq('id', id)
      .then(({ error }) => { if (error) logError('updateBlock', error) })
  },

  archiveBlock: (id) => {
    set(state => ({ blocks: state.blocks.map(b => b.id === id ? { ...b, is_archived: true } : b) }))
    supabase.from('text_blocks').update({ is_archived: true }).eq('id', id)
      .then(({ error }) => { if (error) logError('archiveBlock', error) })
  },

  reorderBlocks: (projectId, orderedIds) => {
    set(state => ({
      blocks: state.blocks.map(b => {
        if (b.project_id !== projectId) return b
        const idx = orderedIds.indexOf(b.id)
        return idx >= 0 ? { ...b, order_index: idx } : b
      }),
    }))
    Promise.all(
      orderedIds.map((id, idx) =>
        supabase.from('text_blocks').update({ order_index: idx }).eq('id', id)
      )
    ).then(results => {
      results.forEach(({ error }) => { if (error) logError('reorderBlocks', error) })
    })
  },

  toggleSceneVisibility: (sceneId) => {
    set(state => {
      const current = state.visibleSceneIds
      if (current === null) {
        const allSceneIds = state.scenes
          .filter(s => !s.is_archived)
          .map(s => s.id)
          .filter(id => id !== sceneId)
        return { visibleSceneIds: allSceneIds }
      }
      const has = current.includes(sceneId)
      return { visibleSceneIds: has ? current.filter(id => id !== sceneId) : [...current, sceneId] }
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
    return blocks.filter(b => b.scene_id === null || visibleSceneIds.includes(b.scene_id))
  },
}))
