import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DraftBlock } from '../types'
import { generateId } from '../lib/id'
import { useBlockStore } from './useBlockStore'

interface DraftState {
  drafts: DraftBlock[]

  // 新規草稿（初版）を作成
  createDraft: (
    textBlockId: string,
    content: string,
    rangeStart?: number | null,
    rangeEnd?: number | null,
    note?: string
  ) => string

  // 同ブロック・同範囲に新バージョンを追加
  addVersion: (textBlockId: string, content: string, note?: string) => string

  // バージョンを採用（ブロック本文に反映）
  adoptVersion: (draftId: string) => void

  // 草稿を削除（論理削除ではなく完全削除）
  deleteDraft: (draftId: string) => void

  // メモを更新
  updateNote: (draftId: string, note: string) => void

  // セレクタ
  getBlockDrafts: (textBlockId: string) => DraftBlock[]
  hasAnyDraft: (textBlockId: string) => boolean
  getActiveDraft: (textBlockId: string) => DraftBlock | undefined
}

export const useDraftStore = create<DraftState>()(
  persist(
    (set, get) => ({
      drafts: [],

      createDraft: (textBlockId, content, rangeStart = null, rangeEnd = null, note) => {
        const id = generateId()
        const existing = get().drafts.filter(d => d.text_block_id === textBlockId)
        const nextVersion = existing.length === 0 ? 1 : Math.max(...existing.map(d => d.version)) + 1

        set(state => ({
          // 既存の active を解除して新版を active に
          drafts: [
            ...state.drafts.map(d =>
              d.text_block_id === textBlockId ? { ...d, is_active: false } : d
            ),
            {
              id,
              text_block_id: textBlockId,
              version: nextVersion,
              content,
              range_start: rangeStart,
              range_end: rangeEnd,
              is_active: true,
              note: note ?? null,
              created_at: new Date().toISOString(),
            },
          ],
        }))
        return id
      },

      addVersion: (textBlockId, content, note) => {
        return get().createDraft(textBlockId, content, null, null, note)
      },

      adoptVersion: (draftId) => {
        const { drafts } = get()
        const draft = drafts.find(d => d.id === draftId)
        if (!draft) return

        const { updateBlock, blocks } = useBlockStore.getState()
        const block = blocks.find(b => b.id === draft.text_block_id)
        if (!block) return

        let newContent: string
        if (draft.range_start !== null && draft.range_end !== null) {
          // 範囲指定あり → 該当範囲だけ置換
          newContent =
            block.content.slice(0, draft.range_start) +
            draft.content +
            block.content.slice(draft.range_end)
        } else {
          // 全体置換
          newContent = draft.content
        }

        updateBlock(block.id, { content: newContent })

        // この草稿を active に、他を非 active に
        set(state => ({
          drafts: state.drafts.map(d =>
            d.text_block_id === draft.text_block_id
              ? { ...d, is_active: d.id === draftId }
              : d
          ),
        }))
      },

      deleteDraft: (draftId) => {
        set(state => ({ drafts: state.drafts.filter(d => d.id !== draftId) }))
      },

      updateNote: (draftId, note) => {
        set(state => ({
          drafts: state.drafts.map(d => d.id === draftId ? { ...d, note } : d),
        }))
      },

      getBlockDrafts: (textBlockId) =>
        get().drafts
          .filter(d => d.text_block_id === textBlockId)
          .sort((a, b) => a.version - b.version),

      hasAnyDraft: (textBlockId) =>
        get().drafts.some(d => d.text_block_id === textBlockId),

      getActiveDraft: (textBlockId) =>
        get().drafts.find(d => d.text_block_id === textBlockId && d.is_active),
    }),
    { name: 'novel_editor_drafts' }
  )
)
