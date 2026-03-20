import { create } from 'zustand'
import type { ProjectTask, TaskStatus } from '../types'
import { generateId } from '../lib/id'
import { supabase } from '../lib/supabase'
import { logError } from '../lib/db'

interface TaskState {
  tasks: ProjectTask[]

  load: () => Promise<void>
  addTask: (projectId: string, title?: string) => string
  updateTask: (id: string, updates: Partial<ProjectTask>) => void
  deleteTask: (id: string) => void
  setStatus: (id: string, status: TaskStatus) => void

  getTasks: (projectId: string) => ProjectTask[]
}

export const useTaskStore = create<TaskState>()((set, get) => ({
  tasks: [],

  load: async () => {
    const { data } = await supabase.from('project_tasks').select('*')
    if (data) set({ tasks: data as ProjectTask[] })
  },

  addTask: (projectId, title = '新しいタスク') => {
    const id = generateId()
    const existing = get().getTasks(projectId)
    const order_index = existing.length === 0 ? 0 : Math.max(...existing.map(t => t.order_index)) + 1
    const now = new Date().toISOString()
    const task: ProjectTask = {
      id,
      project_id: projectId,
      title,
      status: 'todo',
      deadline: null,
      plot_block_id: null,
      scene_id: null,
      note: null,
      order_index,
      created_at: now,
      updated_at: now,
    }
    set(state => ({ tasks: [...state.tasks, task] }))
    supabase.from('project_tasks').insert(task)
      .then(({ error }) => { if (error) logError('addTask', error) })
    return id
  },

  updateTask: (id, updates) => {
    const now = new Date().toISOString()
    set(state => ({
      tasks: state.tasks.map(t =>
        t.id === id ? { ...t, ...updates, updated_at: now } : t
      ),
    }))
    supabase.from('project_tasks').update({ ...updates, updated_at: now }).eq('id', id)
      .then(({ error }) => { if (error) logError('updateTask', error) })
  },

  deleteTask: (id) => {
    set(state => ({ tasks: state.tasks.filter(t => t.id !== id) }))
    supabase.from('project_tasks').delete().eq('id', id)
      .then(({ error }) => { if (error) logError('deleteTask', error) })
  },

  setStatus: (id, status) => {
    get().updateTask(id, { status })
  },

  getTasks: (projectId) =>
    get().tasks
      .filter(t => t.project_id === projectId)
      .sort((a, b) => a.order_index - b.order_index),
}))
