import { create } from 'zustand'
import type { PlotBlock, BlockPlotLink } from '../types'
import { generateId } from '../lib/id'
import { supabase } from '../lib/supabase'
import { logError } from '../lib/db'

type SplitLinksAssignment = Record<string, 'first' | 'second' | 'both'>

interface PlotState {
  plotBlocks: PlotBlock[]
  links: BlockPlotLink[]

  load: () => Promise<void>

  addPlotBlock: (projectId: string, title?: string) => string
  updatePlotBlock: (id: string, updates: Partial<PlotBlock>) => void
  archivePlotBlock: (id: string) => void
  reorderPlotBlocks: (projectId: string, orderedIds: string[]) => void
  splitPlotBlock: (
    originalId: string,
    first: { title: string | null; content: string },
    second: { title: string | null; content: string },
    linksAssignment: SplitLinksAssignment
  ) => void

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

  splitPlotBlock: (originalId, first, second, linksAssignment) => {
    const s = get()
    const original = s.plotBlocks.find(p => p.id === originalId)
    if (!original) return

    const now = new Date().toISOString()
    const firstId = generateId()
    const secondId = generateId()

    // Determine insertion position from sorted order (handles index gaps)
    const allSorted = s.plotBlocks
      .filter(p => p.project_id === original.project_id && !p.is_archived)
      .sort((a, b) => a.order_index - b.order_index)
    const originalPos = allSorted.findIndex(p => p.id === originalId)
    const siblings = allSorted.filter(p => p.id !== originalId)

    // New order: insert first and second at original's position
    const newOrderedIds = [
      ...siblings.slice(0, originalPos).map(p => p.id),
      firstId,
      secondId,
      ...siblings.slice(originalPos).map(p => p.id),
    ]

    const firstBlock: PlotBlock = {
      id: firstId,
      project_id: original.project_id,
      title: first.title,
      content: first.content,
      order_index: newOrderedIds.indexOf(firstId),
      image_id: original.image_id,
      is_archived: false,
      created_at: now,
      updated_at: now,
    }

    const secondBlock: PlotBlock = {
      id: secondId,
      project_id: original.project_id,
      title: second.title,
      content: second.content,
      order_index: newOrderedIds.indexOf(secondId),
      image_id: null,
      is_archived: false,
      created_at: now,
      updated_at: now,
    }

    // Build new links from old links
    const oldLinks = s.links.filter(l => l.plot_block_id === originalId)
    const newLinks: BlockPlotLink[] = []
    for (const link of oldLinks) {
      const assignment = linksAssignment[link.text_block_id] ?? 'first'
      if (assignment === 'first' || assignment === 'both') {
        newLinks.push({ ...link, id: generateId(), plot_block_id: firstId, created_at: now })
      }
      if (assignment === 'second' || assignment === 'both') {
        newLinks.push({ ...link, id: generateId(), plot_block_id: secondId, created_at: now })
      }
    }

    set(state => ({
      plotBlocks: [
        ...state.plotBlocks
          .filter(p => p.id !== originalId)
          .map(p => {
            const newIdx = newOrderedIds.indexOf(p.id)
            return newIdx >= 0 ? { ...p, order_index: newIdx } : p
          }),
        firstBlock,
        secondBlock,
      ],
      links: [
        ...state.links.filter(l => l.plot_block_id !== originalId),
        ...newLinks,
      ],
    }))

    // Persist
    supabase.from('plot_blocks').update({ is_archived: true }).eq('id', originalId)
      .then(({ error }) => { if (error) logError('splitPlotBlock/archive', error) })
    supabase.from('plot_blocks').insert([firstBlock, secondBlock])
      .then(({ error }) => { if (error) logError('splitPlotBlock/insert', error) })
    supabase.from('block_plot_links').delete().eq('plot_block_id', originalId)
      .then(({ error }) => { if (error) logError('splitPlotBlock/deleteLinks', error) })
    if (newLinks.length > 0) {
      supabase.from('block_plot_links').insert(newLinks)
        .then(({ error }) => { if (error) logError('splitPlotBlock/insertLinks', error) })
    }
    // Re-index siblings in DB
    siblings.forEach(p => {
      const newIdx = newOrderedIds.indexOf(p.id)
      if (newIdx !== p.order_index) {
        supabase.from('plot_blocks').update({ order_index: newIdx }).eq('id', p.id)
          .then(({ error }) => { if (error) logError('splitPlotBlock/reorder', error) })
      }
    })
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
