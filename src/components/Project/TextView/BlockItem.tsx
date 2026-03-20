import { useState, useRef } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { TextBlock, PlotBlock } from '../../../types'
import { useBlockStore } from '../../../store/useBlockStore'
import { usePlotStore } from '../../../store/usePlotStore'
import { useDraftStore } from '../../../store/useDraftStore'
import { useMemoStore } from '../../../store/useMemoStore'

type Props = {
  block: TextBlock
  scenes: { id: string; title: string; color: string | null }[]
  plotBlocks: PlotBlock[]
  plotFocused?: boolean
  onOpenDraft?: (blockId: string) => void
}

export function BlockItem({ block, scenes, plotBlocks, plotFocused, onOpenDraft }: Props) {
  const { updateBlock, archiveBlock } = useBlockStore()
  const { linkBlocks, unlinkBlocks, isLinked, getLinkedPlotBlockIds } = usePlotStore()
  const { createDraft, hasAnyDraft, getActiveDraft } = useDraftStore()
  const { getMemosForBlock, addMemo, updateMemo, deleteMemo } = useMemoStore()
  const [focused, setFocused] = useState(false)
  const [showPlotPicker, setShowPlotPicker] = useState(false)
  const [showMemos, setShowMemos] = useState(false)
  const [newMemoContent, setNewMemoContent] = useState('')
  const [selection, setSelection] = useState<{ start: number; end: number } | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const memos = getMemosForBlock(block.id)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const scene = scenes.find(s => s.id === block.scene_id)
  const linkedPlotIds = getLinkedPlotBlockIds(block.id)
  const linkedPlots = plotBlocks.filter(p => linkedPlotIds.includes(p.id))
  const hasDraft = hasAnyDraft(block.id)
  const activeDraft = getActiveDraft(block.id)

  const handleSelectionChange = (e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const t = e.currentTarget
    if (t.selectionStart !== t.selectionEnd) {
      setSelection({ start: t.selectionStart, end: t.selectionEnd })
    } else {
      setSelection(null)
    }
  }

  const handleAddMemo = () => {
    if (!newMemoContent.trim()) return
    const start = selection?.start ?? 0
    const end = selection?.end ?? block.content.length
    addMemo(block.project_id, block.id, start, end, newMemoContent.trim())
    setNewMemoContent('')
    setShowMemos(true)
  }

  const handleCreateDraft = () => {
    if (selection && selection.start !== selection.end) {
      const selectedText = block.content.slice(selection.start, selection.end)
      createDraft(block.id, selectedText, selection.start, selection.end)
    } else {
      createDraft(block.id, block.content)
    }
    onOpenDraft?.(block.id)
  }

  const autoResize = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group bg-white rounded-xl border transition-all ${
        plotFocused
          ? 'border-blue-300 shadow-md ring-2 ring-blue-100'
          : hasDraft
          ? 'border-amber-200'
          : focused
          ? 'border-gray-300 shadow-md'
          : 'border-gray-200 hover:border-gray-300'
      } ${isDragging ? 'shadow-xl' : ''}`}
    >
      {/* ブロックヘッダー */}
      <div className="flex items-center gap-2 px-3 pt-2 pb-1 flex-wrap">
        {/* ドラッグハンドル */}
        <button
          className="text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing touch-none shrink-0"
          {...attributes}
          {...listeners}
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm8-16a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
          </svg>
        </button>

        {/* シーン選択 */}
        <select
          className="text-xs text-gray-500 bg-transparent border-none outline-none cursor-pointer hover:text-gray-700"
          value={block.scene_id ?? ''}
          onChange={e => updateBlock(block.id, { scene_id: e.target.value || null })}
          onClick={e => e.stopPropagation()}
        >
          <option value="">シーンなし</option>
          {scenes.map(s => (
            <option key={s.id} value={s.id}>{s.title}</option>
          ))}
        </select>

        {scene?.color && (
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: scene.color }} />
        )}

        {/* 紐付き プロットバッジ */}
        {linkedPlots.length > 0 && (
          <div className="flex items-center gap-1 flex-wrap">
            {linkedPlots.map(p => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-600 border border-blue-200 rounded px-1.5 py-0.5"
              >
                📋 {p.title}
                <button
                  className="text-blue-300 hover:text-blue-600 ml-0.5"
                  onClick={() => unlinkBlocks(p.id, block.id)}
                >✕</button>
              </span>
            ))}
          </div>
        )}

        {/* 作中時間 */}
        <input
          className="ml-auto text-xs text-gray-400 bg-transparent border-none outline-none w-24 text-right placeholder-gray-300"
          placeholder="作中日時..."
          value={block.chronological_time ?? ''}
          onChange={e => updateBlock(block.id, { chronological_time: e.target.value || null })}
          onClick={e => e.stopPropagation()}
        />

        {/* プロット紐付けボタン */}
        <div className="relative">
          <button
            className="opacity-0 group-hover:opacity-100 text-xs text-gray-400 hover:text-blue-500 transition-opacity px-1"
            onClick={() => setShowPlotPicker(v => !v)}
            title="プロットに紐付け"
          >
            📋
          </button>

          {showPlotPicker && (
            <div className="absolute right-0 top-6 z-20 bg-white rounded-lg shadow-xl border border-gray-200 min-w-[12rem] py-1">
              <p className="text-xs text-gray-400 px-3 py-1 border-b border-gray-100">プロットに紐付け</p>
              {plotBlocks.length === 0 ? (
                <p className="text-xs text-gray-400 px-3 py-2">プロットがありません</p>
              ) : (
                plotBlocks.map(p => {
                  const linked = isLinked(p.id, block.id)
                  return (
                    <button
                      key={p.id}
                      className={`w-full text-left text-xs px-3 py-2 hover:bg-gray-50 flex items-center gap-2 ${
                        linked ? 'text-blue-600 font-medium' : 'text-gray-700'
                      }`}
                      onClick={() => {
                        linked ? unlinkBlocks(p.id, block.id) : linkBlocks(p.id, block.id)
                        setShowPlotPicker(false)
                      }}
                    >
                      <span className={`w-3 h-3 rounded border flex items-center justify-center shrink-0 ${
                        linked ? 'bg-blue-500 border-blue-500' : 'border-gray-300'
                      }`}>
                        {linked && <span className="text-white text-[8px]">✓</span>}
                      </span>
                      {p.title}
                    </button>
                  )
                })
              )}
            </div>
          )}
        </div>

        {/* メモバッジ */}
        <button
          className={`text-xs shrink-0 transition-opacity ${
            memos.length > 0
              ? 'text-yellow-500 hover:text-yellow-700'
              : 'opacity-0 group-hover:opacity-100 text-gray-300 hover:text-yellow-500'
          }`}
          title={`メモ ${memos.length} 件`}
          onClick={() => setShowMemos(v => !v)}
        >
          💬{memos.length > 0 && <span className="ml-0.5">{memos.length}</span>}
        </button>

        {/* 草稿アイコン（草稿あり） */}
        {hasDraft && (
          <button
            className="text-amber-400 hover:text-amber-600 text-xs shrink-0"
            title={`草稿あり（v${activeDraft?.version ?? '?'}）`}
            onClick={() => onOpenDraft?.(block.id)}
          >
            📝
          </button>
        )}

        {/* 削除ボタン */}
        <button
          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity text-xs shrink-0"
          onClick={() => archiveBlock(block.id)}
        >
          ✕
        </button>
      </div>

      {/* テキストエリア */}
      <textarea
        ref={textareaRef}
        className="w-full px-4 pb-1 pt-1 text-sm leading-relaxed bg-transparent outline-none resize-none min-h-[4rem]"
        placeholder="本文を入力..."
        value={block.content}
        onChange={e => {
          updateBlock(block.id, { content: e.target.value })
          autoResize()
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => { setFocused(false); setSelection(null) }}
        onInput={autoResize}
        onSelect={handleSelectionChange}
        onKeyUp={handleSelectionChange}
        rows={3}
      />

      {/* フッター */}
      {focused && (
        <div className="px-4 pb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            {/* 草稿化ボタン */}
            <button
              className="text-xs text-amber-500 hover:text-amber-700 transition-colors"
              onMouseDown={e => e.preventDefault()}
              onClick={handleCreateDraft}
            >
              {selection ? `📝 選択範囲を草稿化 (${selection.end - selection.start}字)` : '📝 草稿を作成'}
            </button>
            {/* メモ追加ボタン */}
            <button
              className="text-xs text-yellow-500 hover:text-yellow-700 transition-colors"
              onMouseDown={e => e.preventDefault()}
              onClick={() => setShowMemos(true)}
            >
              💬 メモを追加
            </button>
          </div>
          <span className="text-xs text-gray-300">
            {block.content.length.toLocaleString()} 字
          </span>
        </div>
      )}

      {/* メモパネル */}
      {showMemos && (
        <div className="border-t border-yellow-100 bg-yellow-50 rounded-b-xl px-4 py-3 space-y-2">
          {/* メモ一覧 */}
          {memos.map(memo => (
            <div key={memo.id} className="flex items-start gap-2 group/memo">
              <textarea
                className="flex-1 text-xs bg-white border border-yellow-200 rounded-lg px-2 py-1.5 outline-none focus:border-yellow-400 resize-none"
                rows={2}
                value={memo.content}
                onChange={e => updateMemo(memo.id, e.target.value)}
              />
              {memo.range_start !== 0 || memo.range_end !== block.content.length ? (
                <span className="text-xs text-yellow-600 shrink-0 mt-1">
                  {block.content.slice(memo.range_start, memo.range_end).slice(0, 12)}…
                </span>
              ) : null}
              <button
                className="opacity-0 group-hover/memo:opacity-100 text-yellow-300 hover:text-red-400 text-xs shrink-0 mt-1"
                onClick={() => deleteMemo(memo.id)}
              >
                ✕
              </button>
            </div>
          ))}

          {/* 新規メモ入力 */}
          <div className="flex gap-2">
            <input
              className="flex-1 text-xs bg-white border border-yellow-200 rounded-lg px-2 py-1.5 outline-none focus:border-yellow-400"
              placeholder={selection ? `「${block.content.slice(selection.start, selection.end).slice(0, 15)}…」へのメモ` : 'メモを入力...'}
              value={newMemoContent}
              onChange={e => setNewMemoContent(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddMemo()}
            />
            <button
              className="text-xs bg-yellow-400 hover:bg-yellow-500 text-white px-2 py-1 rounded-lg"
              onClick={handleAddMemo}
            >
              追加
            </button>
            <button
              className="text-xs text-yellow-400 hover:text-yellow-600"
              onClick={() => setShowMemos(false)}
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
