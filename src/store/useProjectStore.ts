import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Project } from '../types'
import { generateId } from '../lib/id'

interface ProjectState {
  projects: Project[]
  addProject: (data: Pick<Project, 'title'> & Partial<Project>) => string
  updateProject: (id: string, updates: Partial<Project>) => void
  archiveProject: (id: string) => void
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set) => ({
      projects: [],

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
    }),
    { name: 'novel_editor_projects' }
  )
)
