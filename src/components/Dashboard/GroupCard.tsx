import { useRef, useState } from 'react'
import type { StickyGroup } from '../../types'
import { useStickyStore } from '../../store/useStickyStore'

const GROUP_W = 340
const GROUP_H = 260

type Props = {
  group: StickyGroup
}

export function GroupCard({ group }: Props) {
  const { updateGroup, deleteGroup, moveGroup } = useStickyStore()
  const [editingTitle, setEditingTitle] = useState(false)
  const dragState = useRef({ dragging: false, startMX: 0, startMY: 0, startGX: 0, startGY: 0 })

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('input, button')) return
    e.preventDefault()
    dragState.current = {
      dragging: true,
      startMX: e.clientX,
      startMY: e.clientY,
      startGX: group.pos_x,
      startGY: group.pos_y,
    }

    const onMove = (ev: MouseEvent) => {
      if (!dragState.current.dragging) return
      const x = dragState.current.startGX + ev.clientX - dragState.current.startMX
      const y = dragState.current.startGY + ev.clientY - dragState.current.startMY
      moveGroup(group.id, x, y, GROUP_W, GROUP_H)
    }
    const onUp = () => {
      dragState.current.dragging = false
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  return (
    <div
      className="absolute rounded-xl border-2 border-dashed border-gray-400 bg-white/30 backdrop-blur-sm"
      style={{ left: group.pos_x, top: group.pos_y, width: GROUP_W, height: GROUP_H, zIndex: 1 }}
      onMouseDown={handleMouseDown}
    >
      {/* タイトルバー */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-white/60 rounded-t-xl border-b border-dashed border-gray-300">
        {editingTitle ? (
          <input
            autoFocus
            className="flex-1 text-sm font-semibold bg-transparent outline-none"
            placeholder="グループ名"
            value={group.title ?? ''}
            onChange={e => updateGroup(group.id, { title: e.target.value || null })}
            onBlur={() => setEditingTitle(false)}
            onKeyDown={e => e.key === 'Enter' && setEditingTitle(false)}
            onMouseDown={e => e.stopPropagation()}
          />
        ) : (
          <span
            className="flex-1 text-sm font-semibold text-gray-600 cursor-text select-none"
            onDoubleClick={() => setEditingTitle(true)}
          >
            {group.title ?? 'グループ（ダブルクリックで名前編集）'}
          </span>
        )}
        <button
          className="ml-2 text-gray-400 hover:text-red-400 text-xs"
          onMouseDown={e => e.stopPropagation()}
          onClick={() => deleteGroup(group.id)}
        >
          ✕
        </button>
      </div>
    </div>
  )
}

export { GROUP_W, GROUP_H }
