import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { useBlockStore } from '../../../store/useBlockStore'
import { ScenePanel } from './ScenePanel'
import { BlockItem } from './BlockItem'
import { SummaryView } from './SummaryView'

type Props = {
  projectId: string
}

export function TextView({ projectId }: Props) {
  const { getScenes, getVisibleBlocks, addBlock, reorderBlocks, viewMode, setViewMode } = useBlockStore()

  const scenes = getScenes(projectId)
  const blocks = getVisibleBlocks(projectId)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = blocks.findIndex(b => b.id === active.id)
    const newIdx = blocks.findIndex(b => b.id === over.id)
    const reordered = arrayMove(blocks, oldIdx, newIdx)
    reorderBlocks(projectId, reordered.map(b => b.id))
  }

  const totalChars = blocks.reduce((sum, b) => sum + b.content.length, 0)

  return (
    <div className="flex h-full overflow-hidden">
      {/* 左パネル: シーンフィルタ */}
      <div className="w-44 shrink-0">
        <ScenePanel projectId={projectId} />
      </div>

      {/* 中央: エディタ */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* ツールバー */}
        <div className="flex items-center gap-2 px-4 py-2 bg-white border-b border-gray-200 shrink-0">
          {/* 編集/まとめ 切替 */}
          <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
            <button
              className={`px-3 py-1.5 transition-colors ${
                viewMode === 'edit' ? 'bg-gray-800 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
              onClick={() => setViewMode('edit')}
            >
              編集
            </button>
            <button
              className={`px-3 py-1.5 transition-colors ${
                viewMode === 'summary' ? 'bg-gray-800 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
              onClick={() => setViewMode('summary')}
            >
              まとめ表示
            </button>
          </div>

          <span className="ml-auto text-xs text-gray-400">
            {blocks.length} ブロック / {totalChars.toLocaleString()} 字
          </span>
        </div>

        {viewMode === 'summary' ? (
          <SummaryView projectId={projectId} />
        ) : (
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={blocks.map(b => b.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3 max-w-2xl mx-auto">
                  {blocks.map(block => (
                    <BlockItem key={block.id} block={block} scenes={scenes} />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {/* ブロック追加ボタン */}
            <div className="max-w-2xl mx-auto mt-3">
              <button
                className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-gray-300 hover:text-gray-600 transition-colors"
                onClick={() => addBlock(projectId)}
              >
                + ブロックを追加
              </button>
            </div>

            {blocks.length === 0 && (
              <div className="max-w-2xl mx-auto text-center py-16 text-gray-400">
                <p className="text-sm font-medium">ブロックがありません</p>
                <p className="text-xs mt-1">「+ ブロックを追加」で執筆を始めましょう</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
