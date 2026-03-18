import { create } from 'zustand'
import type { Project, SharedResource, SharedResourceType } from '../types'
import { generateId } from '../lib/id'
import { supabase } from '../lib/supabase'
import { logError } from '../lib/db'
import { useAuthStore } from './useAuthStore'

const userId = () => useAuthStore.getState().user?.id ?? ''

interface ProjectState {
  projects: Project[]
  resources: SharedResource[]
  load: () => Promise<void>
  addProject: (data: Pick<Project, 'title'> & Partial<Project>) => string
  updateProject: (id: string, updates: Partial<Project>) => void
  archiveProject: (id: string) => void
  upsertResource: (projectId: string, type: SharedResourceType, content: string) => void
  getResource: (projectId: string, type: SharedResourceType) => SharedResource | undefined
}

export const useProjectStore = create<ProjectState>()((set, get) => ({
  projects: [],
  resources: [],

  load: async () => {
    const [{ data: projects }, { data: resources }] = await Promise.all([
      supabase.from('projects').select('*').eq('is_archived', false),
      supabase.from('shared_resources').select('*'),
    ])
    set({
      projects: (projects ?? []) as Project[],
      resources: (resources ?? []) as SharedResource[],
    })
  },

  addProject: (data) => {
    const id = generateId()
    const now = new Date().toISOString()
    const project: Project = {
      id,
      title: data.title,
      synopsis: data.synopsis ?? null,
      theme: null,
      deadline: null,
      author: null,
      origin_sticky_id: data.origin_sticky_id ?? null,
      is_archived: false,
      created_at: now,
      updated_at: now,
    }
    set(state => ({ projects: [...state.projects, project] }))
    supabase.from('projects').insert({ ...project, user_id: userId() })
      .then(({ error }) => { if (error) logError('addProject', error) })
    return id
  },

  updateProject: (id, updates) => {
    const now = new Date().toISOString()
    set(state => ({
      projects: state.projects.map(p =>
        p.id === id ? { ...p, ...updates, updated_at: now } : p
      ),
    }))
    supabase.from('projects').update({ ...updates, updated_at: now }).eq('id', id)
      .then(({ error }) => { if (error) logError('updateProject', error) })
  },

  archiveProject: (id) => {
    set(state => ({
      projects: state.projects.map(p => p.id === id ? { ...p, is_archived: true } : p),
    }))
    supabase.from('projects').update({ is_archived: true }).eq('id', id)
      .then(({ error }) => { if (error) logError('archiveProject', error) })
  },

  upsertResource: (projectId, type, content) => {
    const existing = get().resources.find(r => r.project_id === projectId && r.type === type)
    const now = new Date().toISOString()
    if (existing) {
      set(state => ({
        resources: state.resources.map(r =>
          r.id === existing.id ? { ...r, content, updated_at: now } : r
        ),
      }))
      supabase.from('shared_resources').update({ content, updated_at: now }).eq('id', existing.id)
        .then(({ error }) => { if (error) logError('upsertResource/update', error) })
    } else {
      const resource: SharedResource = {
        id: generateId(),
        project_id: projectId,
        type,
        content,
        updated_at: now,
      }
      set(state => ({ resources: [...state.resources, resource] }))
      supabase.from('shared_resources').insert(resource)
        .then(({ error }) => { if (error) logError('upsertResource/insert', error) })
    }
  },

  getResource: (projectId, type) =>
    get().resources.find(r => r.project_id === projectId && r.type === type),
}))
