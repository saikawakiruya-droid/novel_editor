import { useState } from 'react'
import {
  DndContext, closestCenter, PointerSensor, KeyboardSensor,
  useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext, sortableKeyboardCoordinates,
  verticalListSortingStrategy, arrayMove,
} from '@dnd-kit/sortable'
import { usePlotStore } from '../../../store/usePlotStore'
import { useBlockStore } from '../../../store/useBlockStore'
import { PlotBlockItem } from './PlotBlockItem'

type Props = { projectId: string }

export function PlotView({ projectId }: Props) {
  const { getPlotBlocks, addPlotBlock, reorderPlotBlocks, getLinkedTextBlockIds } = usePlotStore()
  const { getBlocks } = useBlockStore()
  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(null)

  const plotBlocks = getPlotBlocks(projectId)
  const allTextBlocks = getBlocks(projectId)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const reordered = arrayMove(plotBlocks, plotBlocks.findIndex(p => p.id === active.id), plotBlocks.findIndex(p => p.id === over.id))
    reorderPlotBlocks(projectId, reordered.map(p => p.id))
  }

  // 選択中プロットに紐づく本文ブロック
  const linkedIds = selectedPlotId ? new Set(getLinkedTextBlockIds(selectedPlotId)) : new Set<string>()
  const linkedTextBlocks = allTextBlocks.filter(b => linkedIds.has(b.id))

  return (
    <div className="flex h-full overflow-hidden">
      {/* 左列: プロットブロック */}
      <div className="w-80 shrink-0 flex flex-col border-r border-gray-200 bg-white">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">プロット</span>
          <button
            className="text-xs text-gray-400 hover:text-gray-700"
            onClick={() => {
              const id = addPlotBlock(projectId)
              setSelectedPlotId(id)
            }}
          >
            + 追加
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          {plotBlocks.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p className="text-sm">プロットがありません</p>
              <button
                className="mt-2 text-xs text-blue-500 hover:text-blue-700"
                onClick={() => addPlotBlock(projectId)}
              >
                + プロットを追加
              </button>
            </div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={plotBlocks.map(p => p.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {plotBlocks.map(p => (
                    <PlotBlockItem
                      key={p.id}
                      plotBlock={p}
                      linkedTextBlocks={allTextBlocks.filter(b => getLinkedTextBlockIds(p.id).includes(b.id))}
                      allTextBlocks={allTextBlocks}
                      isSelected={selectedPlotId === p.id}
                      onSelect={() => setSelectedPlotId(prev => prev === p.id ? null : p.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>

      {/* 右列: 対応する本文 */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
        {selectedPlotId ? (
          <>
            <div className="px-5 py-3 bg-white border-b border-gray-200 shrink-0">
              <span className="text-xs text-gray-500">
                <strong className="text-gray-800">
                  {plotBlocks.find(p => p.id === selectedPlotId)?.title}
                </strong>
                {' '}に紐づく本文 ({linkedTextBlocks.length} ブロック)
              </span>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {linkedTextBlocks.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <p className="text-sm">紐づく本文ブロックがありません</p>
                  <p className="text-xs mt-1">本文ビューの 📋 ボタンか、プロットの 🔗 ボタンで紐付けてください</p>
                </div>
              ) : (
                linkedTextBlocks.map(tb => (
                  <div key={tb.id} className="bg-white rounded-xl border border-gray-200 p-4">
                    <textarea
                      className="w-full text-sm leading-relaxed outline-none resize-none bg-transparent"
                      value={tb.content}
                      onChange={e => useBlockStore.getState().updateBlock(tb.id, { content: e.target.value })}
                      rows={Math.max(3, tb.content.split('\n').length + 1)}
                      placeholder="本文を入力..."
                    />
                    <div className="text-right text-xs text-gray-300 mt-1">
                      {tb.content.length.toLocaleString()} 字
                      {tb.chronological_time && (
                        <span className="ml-3 text-gray-400">作中: {tb.chronological_time}</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <p className="text-sm font-medium">プロットを選択してください</p>
            <p className="text-xs mt-1">左のプロットをクリックすると対応する本文が表示されます</p>
          </div>
        )}
      </div>
    </div>
  )
}
