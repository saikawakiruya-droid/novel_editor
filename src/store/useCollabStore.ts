import { create } from 'zustand'
import type { ProjectMember, MemberRole, BlockComment } from '../types'
import { generateId } from '../lib/id'
import { supabase } from '../lib/supabase'
import { logError } from '../lib/db'
import { useAuthStore } from './useAuthStore'

const currentUser = () => useAuthStore.getState().user

interface CollabState {
  members: ProjectMember[]
  comments: BlockComment[]

  load: () => Promise<void>

  // メンバー
  inviteMember: (projectId: string, email: string, role?: MemberRole) => string
  updateRole: (memberId: string, role: MemberRole) => void
  removeMember: (memberId: string) => void
  getMembers: (projectId: string) => ProjectMember[]
  getMyRole: (projectId: string) => MemberRole | 'owner'

  // コメント
  addComment: (projectId: string, content: string, blockId?: string) => string
  resolveComment: (commentId: string) => void
  deleteComment: (commentId: string) => void
  getComments: (projectId: string, blockId?: string | null) => BlockComment[]
}

export const useCollabStore = create<CollabState>()((set, get) => ({
  members: [],
  comments: [],

  load: async () => {
    const [membersRes, commentsRes] = await Promise.all([
      supabase.from('project_members').select('*'),
      supabase.from('block_comments').select('*'),
    ])
    if (membersRes.data) set({ members: membersRes.data as ProjectMember[] })
    if (commentsRes.data) set(state => ({ ...state, comments: commentsRes.data as BlockComment[] }))
  },

  inviteMember: (projectId, email, role = 'editor') => {
    const id = generateId()
    const member: ProjectMember = {
      id,
      project_id: projectId,
      user_id: '',  // 招待後ログイン時に紐付け
      email: email.trim().toLowerCase(),
      role,
      joined_at: new Date().toISOString(),
    }
    set(state => ({ members: [...state.members, member] }))
    supabase.from('project_members').insert(member)
      .then(({ error }) => { if (error) logError('inviteMember', error) })
    return id
  },

  updateRole: (memberId, role) => {
    set(state => ({
      members: state.members.map(m => m.id === memberId ? { ...m, role } : m),
    }))
    supabase.from('project_members').update({ role }).eq('id', memberId)
      .then(({ error }) => { if (error) logError('updateRole', error) })
  },

  removeMember: (memberId) => {
    set(state => ({ members: state.members.filter(m => m.id !== memberId) }))
    supabase.from('project_members').delete().eq('id', memberId)
      .then(({ error }) => { if (error) logError('removeMember', error) })
  },

  getMembers: (projectId) =>
    get().members.filter(m => m.project_id === projectId),

  getMyRole: (projectId) => {
    const user = currentUser()
    if (!user) return 'viewer'
    const member = get().members.find(
      m => m.project_id === projectId && (m.user_id === user.id || m.email === user.email)
    )
    return member?.role ?? 'owner'
  },

  addComment: (projectId, content, blockId) => {
    const user = currentUser()
    const id = generateId()
    const comment: BlockComment = {
      id,
      project_id: projectId,
      text_block_id: blockId ?? null,
      user_id: user?.id ?? '',
      author_email: user?.email ?? '不明',
      content: content.trim(),
      is_resolved: false,
      created_at: new Date().toISOString(),
    }
    set(state => ({ comments: [...state.comments, comment] }))
    supabase.from('block_comments').insert(comment)
      .then(({ error }) => { if (error) logError('addComment', error) })
    return id
  },

  resolveComment: (commentId) => {
    set(state => ({
      comments: state.comments.map(c => c.id === commentId ? { ...c, is_resolved: true } : c),
    }))
    supabase.from('block_comments').update({ is_resolved: true }).eq('id', commentId)
      .then(({ error }) => { if (error) logError('resolveComment', error) })
  },

  deleteComment: (commentId) => {
    set(state => ({ comments: state.comments.filter(c => c.id !== commentId) }))
    supabase.from('block_comments').delete().eq('id', commentId)
      .then(({ error }) => { if (error) logError('deleteComment', error) })
  },

  getComments: (projectId, blockId) => {
    const all = get().comments.filter(c => c.project_id === projectId)
    if (blockId === undefined) return all.sort((a, b) => b.created_at.localeCompare(a.created_at))
    return all
      .filter(c => c.text_block_id === (blockId ?? null))
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
  },
}))
