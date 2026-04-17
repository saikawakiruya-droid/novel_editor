import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { useProjectStore } from '../store/useProjectStore'
import { useStickyStore } from '../store/useStickyStore'
import { useBlockStore } from '../store/useBlockStore'
import { usePlotStore } from '../store/usePlotStore'
import { useDraftStore } from '../store/useDraftStore'
import { useCharacterStore } from '../store/useCharacterStore'
import { useImageStore } from '../store/useImageStore'
import { useTaskStore } from '../store/useTaskStore'
import { useMemoStore } from '../store/useMemoStore'
import { useCollabStore } from '../store/useCollabStore'

let channel: RealtimeChannel | null = null

// テーブルと対応するリロード関数のマップ
const TABLE_LOADERS: Record<string, () => Promise<void>> = {
  projects:         () => useProjectStore.getState().load(),
  shared_resources: () => useProjectStore.getState().load(),
  sticky_notes:     () => useStickyStore.getState().load(),
  sticky_groups:    () => useStickyStore.getState().load(),
  scenes:           () => useBlockStore.getState().load(),
  text_blocks:      () => useBlockStore.getState().load(),
  plot_blocks:      () => usePlotStore.getState().load(),
  block_plot_links: () => usePlotStore.getState().load(),
  draft_blocks:     () => useDraftStore.getState().load(),
  characters:       () => useCharacterStore.getState().load(),
  dialogue_tags:    () => useCharacterStore.getState().load(),
  images:           () => useImageStore.getState().load(),
  project_tasks:    () => useTaskStore.getState().load(),
  block_memos:      () => useMemoStore.getState().load(),
  glossary_terms:   () => useMemoStore.getState().load(),
  project_members:  () => useCollabStore.getState().load(),
  block_comments:   () => useCollabStore.getState().load(),
}

// 短時間に同じテーブルが複数回変更されたとき、リロードをまとめる
const debounceMap: Record<string, ReturnType<typeof setTimeout>> = {}

function scheduleReload(table: string) {
  clearTimeout(debounceMap[table])
  debounceMap[table] = setTimeout(() => {
    TABLE_LOADERS[table]?.()
  }, 500)
}

export function startRealtime() {
  if (channel) return

  channel = supabase.channel('db-realtime')

  for (const table of Object.keys(TABLE_LOADERS)) {
    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table },
      () => scheduleReload(table)
    )
  }

  channel.subscribe()
}

export function stopRealtime() {
  if (channel) {
    supabase.removeChannel(channel)
    channel = null
  }
}
