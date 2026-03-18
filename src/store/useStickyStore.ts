import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { StickyNote, StickyGroup } from '../types'
import { generateId } from '../lib/id'

export const NOTE_COLORS = ['#FEF08A', '#BAE6FD', '#BBF7D0', '#FBCFE8', '#E9D5FF', '#FED7AA']

interface StickyState {
  notes: StickyNote[]
  groups: StickyGroup[]
  addNote: (pos?: { x: number; y: number }) => string
  updateNote: (id: string, updates: Partial<StickyNote>) => void
  archiveNote: (id: string) => void
  addGroup: (pos?: { x: number; y: number }) => string
  updateGroup: (id: string, updates: Partial<StickyGroup>) => void
  deleteGroup: (id: string) => void
  moveGroup: (id: string, x: number, y: number, width: number, height: number) => void
}

export const useStickyStore = create<StickyState>()(
  persist(
    (set, get) => ({
      notes: [],
      groups: [],

      addNote: (pos) => {
        const id = generateId()
        const now = new Date().toISOString()
        set(state => ({
          notes: [...state.notes, {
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
          }],
        }))
        return id
      },

      updateNote: (id, updates) => {
        set(state => ({
          notes: state.notes.map(n =>
            n.id === id ? { ...n, ...updates, updated_at: new Date().toISOString() } : n
          ),
        }))
      },

      archiveNote: (id) => {
        set(state => ({
          notes: state.notes.map(n =>
            n.id === id ? { ...n, is_archived: true } : n
          ),
        }))
      },

      addGroup: (pos) => {
        const id = generateId()
        set(state => ({
          groups: [...state.groups, {
            id,
            title: null,
            pos_x: pos?.x ?? 160,
            pos_y: pos?.y ?? 160,
            created_at: new Date().toISOString(),
          }],
        }))
        return id
      },

      updateGroup: (id, updates) => {
        set(state => ({
          groups: state.groups.map(g =>
            g.id === id ? { ...g, ...updates } : g
          ),
        }))
      },

      deleteGroup: (id) => {
        set(state => ({
          groups: state.groups.filter(g => g.id !== id),
          notes: state.notes.map(n =>
            n.group_id === id ? { ...n, group_id: null } : n
          ),
        }))
      },

      // グループを動かすとき、グループ内の付箋も一緒に動かす
      moveGroup: (id, x, y, width, height) => {
        const { groups, notes } = get()
        const group = groups.find(g => g.id === id)
        if (!group) return
        const dx = x - group.pos_x
        const dy = y - group.pos_y

        // グループの旧範囲内にある付箋を一緒に移動
        const inside = (n: StickyNote) =>
          n.pos_x >= group.pos_x &&
          n.pos_x <= group.pos_x + width &&
          n.pos_y >= group.pos_y &&
          n.pos_y <= group.pos_y + height

        set({
          groups: groups.map(g => g.id === id ? { ...g, pos_x: x, pos_y: y } : g),
          notes: notes.map(n =>
            !n.is_archived && inside(n)
              ? { ...n, pos_x: n.pos_x + dx, pos_y: n.pos_y + dy }
              : n
          ),
        })
      },
    }),
    { name: 'novel_editor_stickies' }
  )
)
