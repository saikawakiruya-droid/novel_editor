import { useRef, useCallback, useState } from 'react'
import type { StickyNote } from '../../types'
import { useStickyStore, NOTE_COLORS } from '../../store/useStickyStore'
import { useProjectStore } from '../../store/useProjectStore'

type Props = {
  note: StickyNote
  onPromoted?: (projectId: string) => void
}

export function StickyNoteCard({ note, onPromoted }: Props) {
  const { updateNote, archiveNote } = useStickyStore()
  const { addProject } = useProjectStore()
  const [showMenu, setShowMenu] = useState(false)
  const [showColors, setShowColors] = useState(false)
  const dragState = useRef({ dragging: false, startMX: 0, startMY: 0, startNX: 0, startNY: 0 })

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('textarea, input, button')) return
    e.preventDefault()
    dragState.current = {
      dragging: true,
      startMX: e.clientX,
      startMY: e.clientY,
      startNX: note.pos_x,
      startNY: note.pos_y,
    }

    const onMove = (ev: MouseEvent) => {
      if (!dragState.current.dragging) return
      updateNote(note.id, {
        pos_x: dragState.current.startNX + ev.clientX - dragState.current.startMX,
        pos_y: dragState.current.startNY + ev.clientY - dragState.current.startMY,
      })
    }
    const onUp = () => {
      dragState.current.dragging = false
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }, [note, updateNote])

  const handlePromote = () => {
    const projectId = addProject({
      title: note.title ?? 'プロジェクト',
      synopsis: note.content || null,
      origin_sticky_id: note.id,
    })
    archiveNote(note.id)
    setShowMenu(false)
    onPromoted?.(projectId)
  }

  const handleTabKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Tab') return
    e.preventDefault()
    const t = e.currentTarget
    const start = t.selectionStart
    const end = t.selectionEnd
    const next = note.content.substring(0, start) + '  ' + note.content.substring(end)
    updateNote(note.id, { content: next })
    setTimeout(() => t.setSelectionRange(start + 2, start + 2), 0)
  }

  return (
    <div
      className="absolute w-56 rounded-lg shadow-md flex flex-col"
      style={{ left: note.pos_x, top: note.pos_y, backgroundColor: note.color, zIndex: 10 }}
      onMouseDown={handleMouseDown}
    >
      {/* ヘッダー */}
      <div className="flex items-center gap-1 px-2 pt-2">
        <input
          className="flex-1 bg-transparent text-sm font-semibold outline-none placeholder-gray-500 cursor-text"
          placeholder="タイトル"
          value={note.title ?? ''}
          onChange={e => updateNote(note.id, { title: e.target.value || null })}
          onMouseDown={e => e.stopPropagation()}
        />
        <div className="relative">
          <button
            className="text-gray-600 hover:text-gray-900 px-1 text-base leading-none"
            onMouseDown={e => e.stopPropagation()}
            onClick={() => { setShowMenu(v => !v); setShowColors(false) }}
          >
            ⋮
          </button>

          {showMenu && (
            <div
              className="absolute right-0 top-6 z-50 bg-white rounded-lg shadow-xl border border-gray-100 text-sm min-w-[9rem]"
              onMouseDown={e => e.stopPropagation()}
            >
              <button
                className="block w-full text-left px-3 py-2 hover:bg-gray-50 rounded-t-lg"
                onClick={() => { setShowColors(true); setShowMenu(false) }}
              >
                色を変更
              </button>
              <button
                className="block w-full text-left px-3 py-2 hover:bg-blue-50 text-blue-600"
                onClick={handlePromote}
              >
                プロジェクト化 →
              </button>
              <button
                className="block w-full text-left px-3 py-2 hover:bg-red-50 text-red-500 rounded-b-lg"
                onClick={() => { archiveNote(note.id); setShowMenu(false) }}
              >
                削除
              </button>
            </div>
          )}

          {showColors && (
            <div
              className="absolute right-0 top-6 z-50 bg-white rounded-lg shadow-xl border border-gray-100 p-2 flex gap-1"
              onMouseDown={e => e.stopPropagation()}
            >
              {NOTE_COLORS.map(c => (
                <button
                  key={c}
                  className="w-6 h-6 rounded-full border-2 border-white shadow hover:scale-110 transition-transform"
                  style={{ backgroundColor: c }}
                  onClick={() => { updateNote(note.id, { color: c }); setShowColors(false) }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 本文（Tab で階層インデント） */}
      <textarea
        className="bg-transparent text-sm resize-none outline-none px-2 pt-1 pb-2 min-h-[4rem] cursor-text"
        placeholder="メモ... (Tab でインデント)"
        value={note.content}
        onChange={e => updateNote(note.id, { content: e.target.value })}
        onMouseDown={e => e.stopPropagation()}
        onKeyDown={handleTabKey}
        rows={4}
      />
    </div>
  )
}
