import { usePlotStore } from '../../../store/usePlotStore'
import { useBlockStore } from '../../../store/useBlockStore'

type Props = {
  projectId: string
  selectedPlotId: string | null
  onSelect: (id: string) => void
}

export function PlotTimeline({ projectId, selectedPlotId, onSelect }: Props) {
  const { getPlotBlocks, getLinkedTextBlockIds } = usePlotStore()
  const { getBlocks } = useBlockStore()

  const plotBlocks = getPlotBlocks(projectId)
  const allTextBlocks = getBlocks(projectId)

  if (plotBlocks.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        <p className="text-sm">プロットがありません</p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-auto p-6">
      {/* 横スクロール: カード + 矢印 */}
      <div className="flex items-start gap-0 min-w-max pb-4">
        {plotBlocks.map((plot, index) => {
          const linkedCount = getLinkedTextBlockIds(plot.id).length
          const linkedBlocks = allTextBlocks.filter(b =>
            new Set(getLinkedTextBlockIds(plot.id)).has(b.id)
          )
          const isSelected = selectedPlotId === plot.id

          return (
            <div key={plot.id} className="flex items-start">
              {/* 矢印コネクタ */}
              {index > 0 && (
                <div className="flex items-center mt-7">
                  <div className="w-6 h-0.5 bg-gray-300" />
                  <div
                    className="w-0 h-0 -ml-px"
                    style={{
                      borderTop: '5px solid transparent',
                      borderBottom: '5px solid transparent',
                      borderLeft: '7px solid #d1d5db',
                    }}
                  />
                </div>
              )}

              {/* プロットカード */}
              <div
                className={`w-44 rounded-xl border-2 p-3 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-blue-400 bg-blue-50 shadow-sm'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                }`}
                onClick={() => onSelect(plot.id)}
              >
                {/* 番号 + タイトル */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-5 h-5 rounded-full bg-gray-700 text-white text-xs flex items-center justify-center shrink-0 font-bold">
                    {index + 1}
                  </span>
                  <span className="text-xs font-semibold text-gray-700 truncate">
                    {plot.title || '無題'}
                  </span>
                </div>

                {/* 内容プレビュー */}
                {plot.content && (
                  <p className="text-xs text-gray-500 mb-2 line-clamp-3 leading-relaxed">
                    {plot.content}
                  </p>
                )}

                {/* 本文リンク数 */}
                <div className="flex items-center gap-1 mt-auto">
                  <span className={`text-xs ${linkedCount > 0 ? 'text-blue-500' : 'text-gray-300'}`}>
                    本文 {linkedCount} ブロック
                  </span>
                </div>

                {/* リンク済み本文ブロックのプレビュー */}
                {linkedBlocks.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-gray-100 space-y-1">
                    {linkedBlocks.slice(0, 2).map(tb => (
                      <p key={tb.id} className="text-xs text-gray-400 truncate">
                        {tb.content.slice(0, 30)}{tb.content.length > 30 ? '…' : ''}
                      </p>
                    ))}
                    {linkedBlocks.length > 2 && (
                      <p className="text-xs text-gray-300">他 {linkedBlocks.length - 2} 件…</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
