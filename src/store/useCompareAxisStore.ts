import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { generateId } from '../lib/id'

// 比較軸の設定（CompareViewと共有する型）
export type ColumnConfig =
  | { type: 'story' }
  | { type: 'chrono' }
  | { type: 'scene';     sceneId: string }
  | { type: 'plot';      plotBlockId: string }
  | { type: 'character'; characterId: string }
  | { type: 'custom';    axisId: string }

export type CustomAxis = {
  id: string
  projectId: string
  name: string
  baseConfig: Exclude<ColumnConfig, { type: 'custom' }>  // カスタム以外の設定を保存
}

interface CompareAxisState {
  axes: CustomAxis[]
  addAxis: (projectId: string, name: string, baseConfig: CustomAxis['baseConfig']) => string
  updateAxis: (id: string, updates: Partial<Pick<CustomAxis, 'name' | 'baseConfig'>>) => void
  deleteAxis: (id: string) => void
  getAxes: (projectId: string) => CustomAxis[]
  getAxis: (id: string) => CustomAxis | undefined
}

export const useCompareAxisStore = create<CompareAxisState>()(
  persist(
    (set, get) => ({
      axes: [],

      addAxis: (projectId, name, baseConfig) => {
        const id = generateId()
        set(state => ({
          axes: [...state.axes, { id, projectId, name, baseConfig }],
        }))
        return id
      },

      updateAxis: (id, updates) => {
        set(state => ({
          axes: state.axes.map(a => a.id === id ? { ...a, ...updates } : a),
        }))
      },

      deleteAxis: (id) => {
        set(state => ({ axes: state.axes.filter(a => a.id !== id) }))
      },

      getAxes: (projectId) =>
        get().axes.filter(a => a.projectId === projectId),

      getAxis: (id) =>
        get().axes.find(a => a.id === id),
    }),
    { name: 'novel_editor_compare_axes' }
  )
)
