import { useState, useRef } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { TextBlock } from '../../../types'
import { useBlockStore } from '../../../store/useBlockStore'

type Props = {
  block: TextBlock
  scenes: { id: string; title: string; color: string | null }[]
}

export function BlockItem({ block, scenes }: Props) {
  const { updateBlock, archiveBlock } = useBlockStore()
  const [focused, setFocused] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const scene = scenes.find(s => s.id === block.scene_id)

  const autoResize = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }

  const charCount = block.content.length

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group bg-white rounded-xl border transition-shadow ${
        focused ? 'border-gray-300 shadow-md' : 'border-gray-200 hover:border-gray-300'
      } ${isDragging ? 'shadow-xl' : ''}`}
    >
      {/* ブロックヘッダー */}
      <div className="flex items-center gap-2 px-3 pt-2 pb-1">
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

        {/* シーンカラーバー */}
        {scene?.color && (
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: scene.color }}
          />
        )}

        {/* 作中時間 */}
        <input
          className="ml-auto text-xs text-gray-400 bg-transparent border-none outline-none w-24 text-right placeholder-gray-300"
          placeholder="作中日時..."
          value={block.chronological_time ?? ''}
          onChange={e => updateBlock(block.id, { chronological_time: e.target.value || null })}
          onClick={e => e.stopPropagation()}
        />

        {/* 削除ボタン */}
        <button
          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-opacity text-xs ml-1 shrink-0"
          onClick={() => archiveBlock(block.id)}
        >
          ✕
        </button>
      </div>

      {/* テキストエリア */}
      <textarea
        ref={textareaRef}
        className="w-full px-4 pb-3 pt-1 text-sm leading-relaxed bg-transparent outline-none resize-none min-h-[4rem]"
        placeholder="本文を入力..."
        value={block.content}
        onChange={e => {
          updateBlock(block.id, { content: e.target.value })
          autoResize()
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onInput={autoResize}
        rows={3}
      />

      {/* フッター（文字数） */}
      {focused && (
        <div className="px-4 pb-2 text-right text-xs text-gray-300">
          {charCount.toLocaleString()} 字
        </div>
      )}
    </div>
  )
}
