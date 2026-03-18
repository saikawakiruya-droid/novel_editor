import { create } from 'zustand'
import type { StickyNote, StickyGroup } from '../types'
import { generateId } from '../lib/id'
import { supabase } from '../lib/supabase'
import { logError } from '../lib/db'
import { useAuthStore } from './useAuthStore'

export const NOTE_COLORS = ['#FEF08A', '#BAE6FD', '#BBF7D0', '#FBCFE8', '#E9D5FF', '#FED7AA']

const userId = () => useAuthStore.getState().user?.id ?? ''

interface StickyState {
  notes: StickyNote[]
  groups: StickyGroup[]
  load: () => Promise<void>
  addNote: (pos?: { x: number; y: number }) => string
  updateNote: (id: string, updates: Partial<StickyNote>) => void
  archiveNote: (id: string) => void
  addGroup: (pos?: { x: number; y: number }) => string
  updateGroup: (id: string, updates: Partial<StickyGroup>) => void
  deleteGroup: (id: string) => void
  moveGroup: (id: string, x: number, y: number, width: number, height: number) => void
}

export const useStickyStore = create<StickyState>()((set, get) => ({
  notes: [],
  groups: [],

  load: async () => {
    const [{ data: groups }, { data: notes }] = await Promise.all([
      supabase.from('sticky_groups').select('*'),
      supabase.from('sticky_notes').select('*').eq('is_archived', false),
    ])
    set({
      groups: (groups ?? []) as StickyGroup[],
      notes: (notes ?? []) as StickyNote[],
    })
  },

  addNote: (pos) => {
    const id = generateId()
    const now = new Date().toISOString()
    const note: StickyNote = {
      id,
      group_id: null,
      title: null,
      content: '',
      pos_x: pos?.x ?? 80 + Math.random() * 160,
      pos_y: pos?.y ?? 80 + Math.random() * 160,
      color: NOTE_COLORS[0],
      is_archived: false,
      created_at: now,
      updated_at: now,
    }
    set(state => ({ notes: [...state.notes, note] }))
    supabase.from('sticky_notes').insert({ ...note, user_id: userId() })
      .then(({ error }) => { if (error) logError('addNote', error) })
    return id
  },

  updateNote: (id, updates) => {
    const now = new Date().toISOString()
    set(state => ({
      notes: state.notes.map(n =>
        n.id === id ? { ...n, ...updates, updated_at: now } : n
      ),
    }))
    supabase.from('sticky_notes').update({ ...updates, updated_at: now }).eq('id', id)
      .then(({ error }) => { if (error) logError('updateNote', error) })
  },

  archiveNote: (id) => {
    set(state => ({
      notes: state.notes.map(n => n.id === id ? { ...n, is_archived: true } : n),
    }))
    supabase.from('sticky_notes').update({ is_archived: true }).eq('id', id)
      .then(({ error }) => { if (error) logError('archiveNote', error) })
  },

  addGroup: (pos) => {
    const id = generateId()
    const group: StickyGroup = {
      id,
      title: null,
      pos_x: pos?.x ?? 160,
      pos_y: pos?.y ?? 160,
      created_at: new Date().toISOString(),
    }
    set(state => ({ groups: [...state.groups, group] }))
    supabase.from('sticky_groups').insert({ ...group, user_id: userId() })
      .then(({ error }) => { if (error) logError('addGroup', error) })
    return id
  },

  updateGroup: (id, updates) => {
    set(state => ({
      groups: state.groups.map(g => g.id === id ? { ...g, ...updates } : g),
    }))
    supabase.from('sticky_groups').update(updates).eq('id', id)
      .then(({ error }) => { if (error) logError('updateGroup', error) })
  },

  deleteGroup: (id) => {
    set(state => ({
      groups: state.groups.filter(g => g.id !== id),
      notes: state.notes.map(n => n.group_id === id ? { ...n, group_id: null } : n),
    }))
    supabase.from('sticky_groups').delete().eq('id', id)
      .then(({ error }) => { if (error) logError('deleteGroup', error) })
  },

  moveGroup: (id, x, y, width, height) => {
    const { groups, notes } = get()
    const group = groups.find(g => g.id === id)
    if (!group) return
    const dx = x - group.pos_x
    const dy = y - group.pos_y

    const inside = (n: StickyNote) =>
      n.pos_x >= group.pos_x && n.pos_x <= group.pos_x + width &&
      n.pos_y >= group.pos_y && n.pos_y <= group.pos_y + height

    const movedNotes = notes.map(n =>
      !n.is_archived && inside(n)
        ? { ...n, pos_x: n.pos_x + dx, pos_y: n.pos_y + dy }
        : n
    )

    set({
      groups: groups.map(g => g.id === id ? { ...g, pos_x: x, pos_y: y } : g),
      notes: movedNotes,
    })

    supabase.from('sticky_groups').update({ pos_x: x, pos_y: y }).eq('id', id)
      .then(({ error }) => { if (error) logError('moveGroup/group', error) })

    const moved = movedNotes.filter((n, i) => n !== notes[i])
    Promise.all(
      moved.map(n =>
        supabase.from('sticky_notes').update({ pos_x: n.pos_x, pos_y: n.pos_y }).eq('id', n.id)
      )
    ).then(results => {
      results.forEach(({ error }) => { if (error) logError('moveGroup/notes', error) })
    })
  },
}))
