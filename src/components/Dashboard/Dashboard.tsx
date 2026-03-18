import { useRef } from 'react'
import { useStickyStore } from '../../store/useStickyStore'
import { StickyNoteCard } from './StickyNoteCard'
import { GroupCard } from './GroupCard'

type Props = {
  onProjectCreated?: (id: string) => void
}

export function Dashboard({ onProjectCreated }: Props) {
  const { notes, groups, addNote, addGroup } = useStickyStore()
  const canvasRef = useRef<HTMLDivElement>(null)

  const activNotes = notes.filter(n => !n.is_archived)

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // キャンバス本体をダブルクリックで付箋追加
    if (e.target !== canvasRef.current) return
    if (e.detail < 2) return
    const rect = canvasRef.current.getBoundingClientRect()
    addNote({ x: e.clientX - rect.left - 112, y: e.clientY - rect.top - 60 })
  }

  const handleAddNote = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    addNote({ x: 40 + Math.random() * (rect.width - 280), y: 40 + Math.random() * (rect.height - 200) })
  }

  const handleAddGroup = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    addGroup({ x: 60 + Math.random() * (rect.width - 400), y: 60 + Math.random() * (rect.height - 300) })
  }

  return (
    <div className="flex flex-col h-full">
      {/* ツールバー */}
      <div className="flex items-center gap-2 px-4 py-2 bg-white border-b border-gray-200 shrink-0">
        <button
          className="px-3 py-1.5 bg-yellow-300 hover:bg-yellow-400 text-sm font-medium rounded-lg transition-colors"
          onClick={handleAddNote}
        >
          + 付箋を追加
        </button>
        <button
          className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-sm font-medium rounded-lg transition-colors"
          onClick={handleAddGroup}
        >
          + グループ
        </button>
        <span className="ml-auto text-xs text-gray-400">
          キャンバスをダブルクリックでも付箋を追加できます
        </span>
      </div>

      {/* キャンバス */}
      <div
        ref={canvasRef}
        className="relative flex-1 overflow-hidden bg-gray-50"
        style={{ backgroundImage: 'radial-gradient(#d1d5db 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        onClick={handleCanvasClick}
        onDoubleClick={handleCanvasClick}
      >
        {/* グループ（付箋より下のレイヤー） */}
        {groups.map(group => (
          <GroupCard key={group.id} group={group} />
        ))}

        {/* 付箋 */}
        {activNotes.map(note => (
          <StickyNoteCard
            key={note.id}
            note={note}
            onPromoted={onProjectCreated}
          />
        ))}

        {activNotes.length === 0 && groups.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 select-none pointer-events-none">
            <p className="text-lg font-medium">アイデアを書き留めましょう</p>
            <p className="text-sm mt-1">「+ 付箋を追加」またはキャンバスをダブルクリック</p>
          </div>
        )}
      </div>
    </div>
  )
}
