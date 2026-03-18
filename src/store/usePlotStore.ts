import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PlotBlock, BlockPlotLink } from '../types'
import { generateId } from '../lib/id'

interface PlotState {
  plotBlocks: PlotBlock[]
  links: BlockPlotLink[]

  // PlotBlock CRUD
  addPlotBlock: (projectId: string, title?: string) => string
  updatePlotBlock: (id: string, updates: Partial<PlotBlock>) => void
  archivePlotBlock: (id: string) => void
  reorderPlotBlocks: (projectId: string, orderedIds: string[]) => void

  // リンク操作
  linkBlocks: (plotBlockId: string, textBlockId: string) => void
  unlinkBlocks: (plotBlockId: string, textBlockId: string) => void
  isLinked: (plotBlockId: string, textBlockId: string) => boolean

  // セレクタ
  getPlotBlocks: (projectId: string) => PlotBlock[]
  getLinkedTextBlockIds: (plotBlockId: string) => string[]
  getLinkedPlotBlockIds: (textBlockId: string) => string[]
}

export const usePlotStore = create<PlotState>()(
  persist(
    (set, get) => ({
      plotBlocks: [],
      links: [],

      addPlotBlock: (projectId, title) => {
        const id = generateId()
        const existing = get().plotBlocks.filter(
          p => p.project_id === projectId && !p.is_archived
        )
        const now = new Date().toISOString()
        set(state => ({
          plotBlocks: [...state.plotBlocks, {
            id,
            project_id: projectId,
            title: title ?? `プロット ${existing.length + 1}`,
            content: '',
            order_index: existing.length,
            image_id: null,
            is_archived: false,
            created_at: now,
            updated_at: now,
          }],
        }))
        return id
      },

      updatePlotBlock: (id, updates) => {
        set(state => ({
          plotBlocks: state.plotBlocks.map(p =>
            p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p
          ),
        }))
      },

      archivePlotBlock: (id) => {
        set(state => ({
          plotBlocks: state.plotBlocks.map(p =>
            p.id === id ? { ...p, is_archived: true } : p
          ),
          // 紐付けも削除
          links: state.links.filter(l => l.plot_block_id !== id),
        }))
      },

      reorderPlotBlocks: (projectId, orderedIds) => {
        set(state => ({
          plotBlocks: state.plotBlocks.map(p => {
            if (p.project_id !== projectId) return p
            const idx = orderedIds.indexOf(p.id)
            return idx >= 0 ? { ...p, order_index: idx } : p
          }),
        }))
      },

      linkBlocks: (plotBlockId, textBlockId) => {
        if (get().isLinked(plotBlockId, textBlockId)) return
        set(state => ({
          links: [...state.links, {
            id: generateId(),
            text_block_id: textBlockId,
            plot_block_id: plotBlockId,
            text_range_start: null,
            text_range_end: null,
            plot_range_start: null,
            plot_range_end: null,
            created_at: new Date().toISOString(),
          }],
        }))
      },

      unlinkBlocks: (plotBlockId, textBlockId) => {
        set(state => ({
          links: state.links.filter(
            l => !(l.plot_block_id === plotBlockId && l.text_block_id === textBlockId)
          ),
        }))
      },

      isLinked: (plotBlockId, textBlockId) =>
        get().links.some(
          l => l.plot_block_id === plotBlockId && l.text_block_id === textBlockId
        ),

      getPlotBlocks: (projectId) =>
        get().plotBlocks
          .filter(p => p.project_id === projectId && !p.is_archived)
          .sort((a, b) => a.order_index - b.order_index),

      getLinkedTextBlockIds: (plotBlockId) =>
        get().links
          .filter(l => l.plot_block_id === plotBlockId)
          .map(l => l.text_block_id),

      getLinkedPlotBlockIds: (textBlockId) =>
        get().links
          .filter(l => l.text_block_id === textBlockId)
          .map(l => l.plot_block_id),
    }),
    { name: 'novel_editor_plots' }
  )
)
