import { useState, useCallback } from 'react'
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
import { usePlotStore } from '../../../store/usePlotStore'
import { ScenePanel } from './ScenePanel'
import { BlockItem } from './BlockItem'
import { SummaryView } from './SummaryView'

type Props = {
  projectId: string
  onOpenDraft?: (blockId: string) => void
}

export function TextView({ projectId, onOpenDraft }: Props) {
  const { getScenes, getVisibleBlocks, addBlock, reorderBlocks, viewMode, setViewMode } = useBlockStore()
  const { getPlotBlocks, getLinkedTextBlockIds, addPlotBlock } = usePlotStore()

  const [focusPlotId, setFocusPlotId] = useState<string | null>(null)
  const [scenePanelOpen, setScenePanelOpen] = useState(false)
  const toggleScenePanel = useCallback(() => setScenePanelOpen(v => !v), [])

  const scenes = getScenes(projectId)
  const allVisibleBlocks = getVisibleBlocks(projectId)
  const plotBlocks = getPlotBlocks(projectId)

  // プロット絞り込みが有効なら対応ブロックのみ表示
  const linkedIds = focusPlotId ? new Set(getLinkedTextBlockIds(focusPlotId)) : null
  const blocks = linkedIds
    ? allVisibleBlocks.filter(b => linkedIds.has(b.id))
    : allVisibleBlocks

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = allVisibleBlocks.findIndex(b => b.id === active.id)
    const newIdx = allVisibleBlocks.findIndex(b => b.id === over.id)
    const reordered = arrayMove(allVisibleBlocks, oldIdx, newIdx)
    reorderBlocks(projectId, reordered.map(b => b.id))
  }

  const focusedPlot = plotBlocks.find(p => p.id === focusPlotId)
  const totalChars = blocks.reduce((sum, b) => sum + b.content.length, 0)

  return (
    <div className="flex h-full overflow-hidden">
      {/* 左パネル: シーンフィルタ（PC: 常時表示、スマホ: オーバーレイ） */}
      <div className={`shrink-0 transition-all duration-200 ${
        scenePanelOpen ? 'w-44' : 'w-0 overflow-hidden'
      } sm:w-44`}>
        <ScenePanel projectId={projectId} />
      </div>

      {/* スマホ用オーバーレイ（パネルが開いているとき背景を暗くしてタップで閉じる） */}
      {scenePanelOpen && (
        <div
          className="fixed inset-0 z-10 bg-black/20 sm:hidden"
          onClick={() => setScenePanelOpen(false)}
        />
      )}

      {/* 中央: エディタ */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* ツールバー */}
        <div className="flex items-center gap-2 px-4 py-2 bg-white border-b border-gray-200 shrink-0 flex-wrap">
          {/* スマホ: シーンパネル トグル */}
          <button
            className="sm:hidden p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
            onClick={toggleScenePanel}
            title="シーンパネル"
          >
            ☰
          </button>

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

          {/* プロット絞り込みセレクタ */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-400 shrink-0">プロット:</span>
            <select
              className={`text-xs border rounded-lg px-2 py-1.5 outline-none transition-colors ${
                focusPlotId
                  ? 'border-blue-300 bg-blue-50 text-blue-700 font-medium'
                  : 'border-gray-200 text-gray-600 bg-white'
              }`}
              value={focusPlotId ?? ''}
              onChange={e => setFocusPlotId(e.target.value || null)}
            >
              <option value="">すべて表示</option>
              {plotBlocks.map(p => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>

            {/* プロット追加ショートカット */}
            {plotBlocks.length === 0 && (
              <button
                className="text-xs text-blue-500 hover:text-blue-700"
                onClick={() => addPlotBlock(projectId)}
              >
                + プロット作成
              </button>
            )}
          </div>

          {/* プロット絞り込み中バナー */}
          {focusPlotId && (
            <div className="flex items-center gap-2 px-2 py-1 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700">
              <span>📋 <strong>{focusedPlot?.title}</strong> に紐づくブロックのみ表示中</span>
              <button
                className="text-blue-400 hover:text-blue-700 font-medium"
                onClick={() => setFocusPlotId(null)}
              >
                解除
              </button>
            </div>
          )}

          <span className="ml-auto text-xs text-gray-400 shrink-0">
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
                    <BlockItem
                      key={block.id}
                      block={block}
                      scenes={scenes}
                      plotBlocks={plotBlocks}
                      plotFocused={focusPlotId !== null}
                      onOpenDraft={onOpenDraft}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {/* ブロック追加ボタン */}
            <div className="max-w-2xl mx-auto mt-3">
              {focusPlotId ? (
                // 絞り込み中: 新ブロック追加 + 自動リンク
                <button
                  className="w-full py-3 border-2 border-dashed border-blue-200 rounded-xl text-sm text-blue-400 hover:border-blue-300 hover:text-blue-600 transition-colors"
                  onClick={() => {
                    const id = addBlock(projectId)
                    usePlotStore.getState().linkBlocks(focusPlotId, id)
                  }}
                >
                  + このプロットにブロックを追加
                </button>
              ) : (
                <button
                  className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-gray-300 hover:text-gray-600 transition-colors"
                  onClick={() => addBlock(projectId)}
                >
                  + ブロックを追加
                </button>
              )}
            </div>

            {blocks.length === 0 && (
              <div className="max-w-2xl mx-auto text-center py-16 text-gray-400">
                {focusPlotId ? (
                  <>
                    <p className="text-sm font-medium">このプロットに紐づくブロックがありません</p>
                    <p className="text-xs mt-1">ブロックの 📋 ボタンでプロットと紐付けるか、下のボタンで追加してください</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium">ブロックがありません</p>
                    <p className="text-xs mt-1">「+ ブロックを追加」で執筆を始めましょう</p>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
