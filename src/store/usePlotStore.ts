import { create } from 'zustand'
import type { PlotBlock, BlockPlotLink } from '../types'
import { generateId } from '../lib/id'
import { supabase } from '../lib/supabase'
import { logError } from '../lib/db'

interface PlotState {
  plotBlocks: PlotBlock[]
  links: BlockPlotLink[]

  load: () => Promise<void>

  addPlotBlock: (projectId: string, title?: string) => string
  updatePlotBlock: (id: string, updates: Partial<PlotBlock>) => void
  archivePlotBlock: (id: string) => void
  reorderPlotBlocks: (projectId: string, orderedIds: string[]) => void

  linkBlocks: (plotBlockId: string, textBlockId: string) => void
  unlinkBlocks: (plotBlockId: string, textBlockId: string) => void
  isLinked: (plotBlockId: string, textBlockId: string) => boolean

  getPlotBlocks: (projectId: string) => PlotBlock[]
  getLinkedTextBlockIds: (plotBlockId: string) => string[]
  getLinkedPlotBlockIds: (textBlockId: string) => string[]
}

export const usePlotStore = create<PlotState>()((set, get) => ({
  plotBlocks: [],
  links: [],

  load: async () => {
    const [{ data: plotBlocks }, { data: links }] = await Promise.all([
      supabase.from('plot_blocks').select('*').eq('is_archived', false),
      supabase.from('block_plot_links').select('*'),
    ])
    set({
      plotBlocks: (plotBlocks ?? []) as PlotBlock[],
      links: (links ?? []) as BlockPlotLink[],
    })
  },

  addPlotBlock: (projectId, title) => {
    const id = generateId()
    const existing = get().plotBlocks.filter(p => p.project_id === projectId && !p.is_archived)
    const now = new Date().toISOString()
    const block: PlotBlock = {
      id,
      project_id: projectId,
      title: title ?? `プロット ${existing.length + 1}`,
      content: '',
      order_index: existing.length,
      image_id: null,
      is_archived: false,
      created_at: now,
      updated_at: now,
    }
    set(state => ({ plotBlocks: [...state.plotBlocks, block] }))
    supabase.from('plot_blocks').insert(block)
      .then(({ error }) => { if (error) logError('addPlotBlock', error) })
    return id
  },

  updatePlotBlock: (id, updates) => {
    const now = new Date().toISOString()
    set(state => ({
      plotBlocks: state.plotBlocks.map(p =>
        p.id === id ? { ...p, ...updates, updated_at: now } : p
      ),
    }))
    supabase.from('plot_blocks').update({ ...updates, updated_at: now }).eq('id', id)
      .then(({ error }) => { if (error) logError('updatePlotBlock', error) })
  },

  archivePlotBlock: (id) => {
    set(state => ({
      plotBlocks: state.plotBlocks.map(p => p.id === id ? { ...p, is_archived: true } : p),
      links: state.links.filter(l => l.plot_block_id !== id),
    }))
    supabase.from('plot_blocks').update({ is_archived: true }).eq('id', id)
      .then(({ error }) => { if (error) logError('archivePlotBlock', error) })
    supabase.from('block_plot_links').delete().eq('plot_block_id', id)
      .then(({ error }) => { if (error) logError('archivePlotBlock/links', error) })
  },

  reorderPlotBlocks: (projectId, orderedIds) => {
    set(state => ({
      plotBlocks: state.plotBlocks.map(p => {
        if (p.project_id !== projectId) return p
        const idx = orderedIds.indexOf(p.id)
        return idx >= 0 ? { ...p, order_index: idx } : p
      }),
    }))
    Promise.all(
      orderedIds.map((id, idx) =>
        supabase.from('plot_blocks').update({ order_index: idx }).eq('id', id)
      )
    ).then(results => {
      results.forEach(({ error }) => { if (error) logError('reorderPlotBlocks', error) })
    })
  },

  linkBlocks: (plotBlockId, textBlockId) => {
    if (get().isLinked(plotBlockId, textBlockId)) return
    const link: BlockPlotLink = {
      id: generateId(),
      text_block_id: textBlockId,
      plot_block_id: plotBlockId,
      text_range_start: null,
      text_range_end: null,
      plot_range_start: null,
      plot_range_end: null,
      created_at: new Date().toISOString(),
    }
    set(state => ({ links: [...state.links, link] }))
    supabase.from('block_plot_links').insert(link)
      .then(({ error }) => { if (error) logError('linkBlocks', error) })
  },

  unlinkBlocks: (plotBlockId, textBlockId) => {
    set(state => ({
      links: state.links.filter(
        l => !(l.plot_block_id === plotBlockId && l.text_block_id === textBlockId)
      ),
    }))
    supabase.from('block_plot_links')
      .delete()
      .eq('plot_block_id', plotBlockId)
      .eq('text_block_id', textBlockId)
      .then(({ error }) => { if (error) logError('unlinkBlocks', error) })
  },

  isLinked: (plotBlockId, textBlockId) =>
    get().links.some(l => l.plot_block_id === plotBlockId && l.text_block_id === textBlockId),

  getPlotBlocks: (projectId) =>
    get().plotBlocks
      .filter(p => p.project_id === projectId && !p.is_archived)
      .sort((a, b) => a.order_index - b.order_index),

  getLinkedTextBlockIds: (plotBlockId) =>
    get().links.filter(l => l.plot_block_id === plotBlockId).map(l => l.text_block_id),

  getLinkedPlotBlockIds: (textBlockId) =>
    get().links.filter(l => l.text_block_id === textBlockId).map(l => l.plot_block_id),
}))
