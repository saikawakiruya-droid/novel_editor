import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { PlotBlock, TextBlock } from '../../../types'
import { usePlotStore } from '../../../store/usePlotStore'
import { useImageStore } from '../../../store/useImageStore'
import { ImageThumbnail } from '../../common/ImageThumbnail'
import { PlotSplitModal } from './PlotSplitModal'

type Props = {
  plotBlock: PlotBlock
  linkedTextBlocks: TextBlock[]
  allTextBlocks: TextBlock[]
  isSelected: boolean
  onSelect: () => void
}

export function PlotBlockItem({ plotBlock, linkedTextBlocks, allTextBlocks, isSelected, onSelect }: Props) {
  const { updatePlotBlock, archivePlotBlock, linkBlocks, unlinkBlocks, isLinked } = usePlotStore()
  const { getImage } = useImageStore()
  const [showLinkPicker, setShowLinkPicker] = useState(false)
  const [showSplitModal, setShowSplitModal] = useState(false)

  const image = plotBlock.image_id ? getImage(plotBlock.image_id) : null

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: plotBlock.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group rounded-xl border transition-all cursor-pointer ${
        isSelected
          ? 'border-blue-300 bg-blue-50 shadow-md'
          : 'border-gray-200 bg-white hover:border-gray-300'
      } ${isDragging ? 'shadow-xl' : ''}`}
      onClick={onSelect}
    >
      {/* ヘッダー */}
      <div className="flex items-center gap-2 px-3 pt-2 pb-1">
        <button
          className="text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing touch-none shrink-0"
          {...attributes}
          {...listeners}
          onClick={e => e.stopPropagation()}
        >
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm8-16a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
          </svg>
        </button>

        <input
          className="flex-1 text-sm font-semibold bg-transparent outline-none placeholder-gray-400"
          placeholder="プロットタイトル"
          value={plotBlock.title ?? ''}
          onChange={e => updatePlotBlock(plotBlock.id, { title: e.target.value || null })}
          onClick={e => e.stopPropagation()}
        />

        {/* 本文リンク数バッジ */}
        {linkedTextBlocks.length > 0 && (
          <span className="text-xs bg-blue-100 text-blue-600 rounded-full px-2 py-0.5 shrink-0">
            本文 {linkedTextBlocks.length}
          </span>
        )}

        {/* 本文紐付けボタン */}
        <div className="relative" onClick={e => e.stopPropagation()}>
          <button
            className="opacity-0 group-hover:opacity-100 text-xs text-gray-400 hover:text-blue-500 px-1"
            onClick={() => setShowLinkPicker(v => !v)}
            title="本文ブロックに紐付け"
          >
            🔗
          </button>
          {showLinkPicker && (
            <div className="absolute right-0 top-6 z-30 bg-white rounded-lg shadow-xl border border-gray-200 min-w-[14rem] py-1 max-h-60 overflow-y-auto">
              <p className="text-xs text-gray-400 px-3 py-1 border-b border-gray-100">本文ブロックを紐付け</p>
              {allTextBlocks.length === 0 ? (
                <p className="text-xs text-gray-400 px-3 py-2">本文ブロックがありません</p>
              ) : (
                allTextBlocks.map(tb => {
                  const linked = isLinked(plotBlock.id, tb.id)
                  const preview = tb.content.slice(0, 40) || '（空のブロック）'
                  return (
                    <button
                      key={tb.id}
                      className={`w-full text-left text-xs px-3 py-2 hover:bg-gray-50 flex items-start gap-2 ${
                        linked ? 'text-blue-600' : 'text-gray-700'
                      }`}
                      onClick={() => linked ? unlinkBlocks(plotBlock.id, tb.id) : linkBlocks(plotBlock.id, tb.id)}
                    >
                      <span className={`mt-0.5 w-3 h-3 rounded border flex items-center justify-center shrink-0 ${
                        linked ? 'bg-blue-500 border-blue-500' : 'border-gray-300'
                      }`}>
                        {linked && <span className="text-white text-[8px]">✓</span>}
                      </span>
                      <span className="line-clamp-2">{preview}</span>
                    </button>
                  )
                })
              )}
            </div>
          )}
        </div>

        {/* 分割ボタン */}
        <button
          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-blue-400 text-xs shrink-0"
          onClick={e => { e.stopPropagation(); setShowSplitModal(true) }}
          title="ブロックを分割"
        >
          ✂
        </button>

        <button
          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-xs shrink-0"
          onClick={e => { e.stopPropagation(); archivePlotBlock(plotBlock.id) }}
        >
          ✕
        </button>
      </div>

      {/* 画像サムネイル（設定済みの場合） */}
      {image && (
        <div className="px-3 pb-1">
          <ImageThumbnail imageId={image.id} dataUrl={image.url} category={image.category} size="sm" />
        </div>
      )}

      {/* プロット内容 */}
      <textarea
        className="w-full px-3 pb-2 pt-0.5 text-xs leading-relaxed bg-transparent outline-none resize-none text-gray-600 placeholder-gray-300"
        placeholder="プロットの内容..."
        value={plotBlock.content}
        onChange={e => updatePlotBlock(plotBlock.id, { content: e.target.value })}
        onClick={e => e.stopPropagation()}
        rows={2}
      />

      {/* 分割モーダル */}
      {showSplitModal && (
        <PlotSplitModal
          plotBlock={plotBlock}
          linkedTextBlocks={linkedTextBlocks}
          onClose={() => setShowSplitModal(false)}
        />
      )}
    </div>
  )
}
