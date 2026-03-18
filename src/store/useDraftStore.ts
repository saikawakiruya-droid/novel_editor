import { create } from 'zustand'
import type { DraftBlock } from '../types'
import { generateId } from '../lib/id'
import { supabase } from '../lib/supabase'
import { logError } from '../lib/db'
import { useBlockStore } from './useBlockStore'

interface DraftState {
  drafts: DraftBlock[]

  load: () => Promise<void>

  createDraft: (
    textBlockId: string,
    content: string,
    rangeStart?: number | null,
    rangeEnd?: number | null,
    note?: string
  ) => string

  addVersion: (textBlockId: string, content: string, note?: string) => string
  adoptVersion: (draftId: string) => void
  deleteDraft: (draftId: string) => void
  updateNote: (draftId: string, note: string) => void

  getBlockDrafts: (textBlockId: string) => DraftBlock[]
  hasAnyDraft: (textBlockId: string) => boolean
  getActiveDraft: (textBlockId: string) => DraftBlock | undefined
}

export const useDraftStore = create<DraftState>()((set, get) => ({
  drafts: [],

  load: async () => {
    const { data } = await supabase.from('draft_blocks').select('*')
    set({ drafts: (data ?? []) as DraftBlock[] })
  },

  createDraft: (textBlockId, content, rangeStart = null, rangeEnd = null, note) => {
    const id = generateId()
    const existing = get().drafts.filter(d => d.text_block_id === textBlockId)
    const nextVersion = existing.length === 0 ? 1 : Math.max(...existing.map(d => d.version)) + 1
    const draft: DraftBlock = {
      id,
      text_block_id: textBlockId,
      version: nextVersion,
      content,
      range_start: rangeStart,
      range_end: rangeEnd,
      is_active: true,
      note: note ?? null,
      created_at: new Date().toISOString(),
    }

    set(state => ({
      drafts: [
        ...state.drafts.map(d =>
          d.text_block_id === textBlockId ? { ...d, is_active: false } : d
        ),
        draft,
      ],
    }))

    // 既存の is_active を false に、新版を insert
    supabase.from('draft_blocks')
      .update({ is_active: false })
      .eq('text_block_id', textBlockId)
      .then(({ error }) => { if (error) logError('createDraft/deactivate', error) })
    supabase.from('draft_blocks').insert(draft)
      .then(({ error }) => { if (error) logError('createDraft/insert', error) })

    return id
  },

  addVersion: (textBlockId, content, note) => {
    return get().createDraft(textBlockId, content, null, null, note)
  },

  adoptVersion: (draftId) => {
    const { drafts } = get()
    const draft = drafts.find(d => d.id === draftId)
    if (!draft) return

    const { updateBlock, blocks } = useBlockStore.getState()
    const block = blocks.find(b => b.id === draft.text_block_id)
    if (!block) return

    let newContent: string
    if (draft.range_start !== null && draft.range_end !== null) {
      newContent =
        block.content.slice(0, draft.range_start) +
        draft.content +
        block.content.slice(draft.range_end)
    } else {
      newContent = draft.content
    }

    updateBlock(block.id, { content: newContent })

    set(state => ({
      drafts: state.drafts.map(d =>
        d.text_block_id === draft.text_block_id
          ? { ...d, is_active: d.id === draftId }
          : d
      ),
    }))

    supabase.from('draft_blocks')
      .update({ is_active: false })
      .eq('text_block_id', draft.text_block_id)
      .then(({ error }) => { if (error) logError('adoptVersion/deactivate', error) })
    supabase.from('draft_blocks')
      .update({ is_active: true })
      .eq('id', draftId)
      .then(({ error }) => { if (error) logError('adoptVersion/activate', error) })
  },

  deleteDraft: (draftId) => {
    set(state => ({ drafts: state.drafts.filter(d => d.id !== draftId) }))
    supabase.from('draft_blocks').delete().eq('id', draftId)
      .then(({ error }) => { if (error) logError('deleteDraft', error) })
  },

  updateNote: (draftId, note) => {
    set(state => ({
      drafts: state.drafts.map(d => d.id === draftId ? { ...d, note } : d),
    }))
    supabase.from('draft_blocks').update({ note }).eq('id', draftId)
      .then(({ error }) => { if (error) logError('updateNote', error) })
  },

  getBlockDrafts: (textBlockId) =>
    get().drafts
      .filter(d => d.text_block_id === textBlockId)
      .sort((a, b) => a.version - b.version),

  hasAnyDraft: (textBlockId) =>
    get().drafts.some(d => d.text_block_id === textBlockId),

  getActiveDraft: (textBlockId) =>
    get().drafts.find(d => d.text_block_id === textBlockId && d.is_active),
}))
