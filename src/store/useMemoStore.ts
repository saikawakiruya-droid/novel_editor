import { create } from 'zustand'
import type { BlockMemo, GlossaryTerm } from '../types'
import { generateId } from '../lib/id'
import { supabase } from '../lib/supabase'
import { logError } from '../lib/db'

interface MemoState {
  memos: BlockMemo[]
  glossaryTerms: GlossaryTerm[]

  load: () => Promise<void>

  // メモ
  addMemo: (projectId: string, blockId: string, start: number, end: number, content: string) => string
  updateMemo: (id: string, content: string) => void
  deleteMemo: (id: string) => void
  getMemosForBlock: (blockId: string) => BlockMemo[]
  getMemosForProject: (projectId: string) => BlockMemo[]

  // 用語集
  addTerm: (projectId: string, term: string, definition?: string) => string
  updateTerm: (id: string, updates: Partial<Pick<GlossaryTerm, 'term' | 'definition'>>) => void
  deleteTerm: (id: string) => void
  getTerms: (projectId: string) => GlossaryTerm[]
}

export const useMemoStore = create<MemoState>()((set, get) => ({
  memos: [],
  glossaryTerms: [],

  load: async () => {
    const [memosRes, termsRes] = await Promise.all([
      supabase.from('block_memos').select('*'),
      supabase.from('glossary_terms').select('*'),
    ])
    if (memosRes.data) set({ memos: memosRes.data as BlockMemo[] })
    if (termsRes.data) set(state => ({ ...state, glossaryTerms: termsRes.data as GlossaryTerm[] }))
  },

  addMemo: (projectId, blockId, start, end, content) => {
    const id = generateId()
    const now = new Date().toISOString()
    const memo: BlockMemo = {
      id,
      project_id: projectId,
      text_block_id: blockId,
      range_start: start,
      range_end: end,
      content,
      created_at: now,
      updated_at: now,
    }
    set(state => ({ memos: [...state.memos, memo] }))
    supabase.from('block_memos').insert(memo)
      .then(({ error }) => { if (error) logError('addMemo', error) })
    return id
  },

  updateMemo: (id, content) => {
    const now = new Date().toISOString()
    set(state => ({
      memos: state.memos.map(m => m.id === id ? { ...m, content, updated_at: now } : m),
    }))
    supabase.from('block_memos').update({ content, updated_at: now }).eq('id', id)
      .then(({ error }) => { if (error) logError('updateMemo', error) })
  },

  deleteMemo: (id) => {
    set(state => ({ memos: state.memos.filter(m => m.id !== id) }))
    supabase.from('block_memos').delete().eq('id', id)
      .then(({ error }) => { if (error) logError('deleteMemo', error) })
  },

  getMemosForBlock: (blockId) =>
    get().memos.filter(m => m.text_block_id === blockId),

  getMemosForProject: (projectId) =>
    get().memos
      .filter(m => m.project_id === projectId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at)),

  addTerm: (projectId, term, definition = '') => {
    const id = generateId()
    const now = new Date().toISOString()
    const t: GlossaryTerm = {
      id,
      project_id: projectId,
      term: term.trim(),
      definition,
      created_at: now,
      updated_at: now,
    }
    set(state => ({ glossaryTerms: [...state.glossaryTerms, t] }))
    supabase.from('glossary_terms').insert(t)
      .then(({ error }) => { if (error) logError('addTerm', error) })
    return id
  },

  updateTerm: (id, updates) => {
    const now = new Date().toISOString()
    set(state => ({
      glossaryTerms: state.glossaryTerms.map(t =>
        t.id === id ? { ...t, ...updates, updated_at: now } : t
      ),
    }))
    supabase.from('glossary_terms').update({ ...updates, updated_at: now }).eq('id', id)
      .then(({ error }) => { if (error) logError('updateTerm', error) })
  },

  deleteTerm: (id) => {
    set(state => ({ glossaryTerms: state.glossaryTerms.filter(t => t.id !== id) }))
    supabase.from('glossary_terms').delete().eq('id', id)
      .then(({ error }) => { if (error) logError('deleteTerm', error) })
  },

  getTerms: (projectId) =>
    get().glossaryTerms
      .filter(t => t.project_id === projectId)
      .sort((a, b) => a.term.localeCompare(b.term, 'ja')),
}))
