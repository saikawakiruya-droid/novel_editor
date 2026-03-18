import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Project, SharedResource, SharedResourceType } from '../types'
import { generateId } from '../lib/id'

interface ProjectState {
  projects: Project[]
  resources: SharedResource[]
  addProject: (data: Pick<Project, 'title'> & Partial<Project>) => string
  updateProject: (id: string, updates: Partial<Project>) => void
  archiveProject: (id: string) => void
  upsertResource: (projectId: string, type: SharedResourceType, content: string) => void
  getResource: (projectId: string, type: SharedResourceType) => SharedResource | undefined
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: [],
      resources: [],

      addProject: (data) => {
        const id = generateId()
        const now = new Date().toISOString()
        set(state => ({
          projects: [...state.projects, {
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
          }],
        }))
        return id
      },

      updateProject: (id, updates) => {
        set(state => ({
          projects: state.projects.map(p =>
            p.id === id
              ? { ...p, ...updates, updated_at: new Date().toISOString() }
              : p
          ),
        }))
      },

      archiveProject: (id) => {
        set(state => ({
          projects: state.projects.map(p =>
            p.id === id ? { ...p, is_archived: true } : p
          ),
        }))
      },

      upsertResource: (projectId, type, content) => {
        const existing = get().resources.find(
          r => r.project_id === projectId && r.type === type
        )
        const now = new Date().toISOString()
        if (existing) {
          set(state => ({
            resources: state.resources.map(r =>
              r.id === existing.id ? { ...r, content, updated_at: now } : r
            ),
          }))
        } else {
          set(state => ({
            resources: [...state.resources, {
              id: generateId(),
              project_id: projectId,
              type,
              content,
              updated_at: now,
            }],
          }))
        }
      },

      getResource: (projectId, type) =>
        get().resources.find(r => r.project_id === projectId && r.type === type),
    }),
    { name: 'novel_editor_projects' }
  )
)
