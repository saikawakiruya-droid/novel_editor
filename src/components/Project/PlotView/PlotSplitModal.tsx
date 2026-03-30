import { useState } from 'react'
import type { PlotBlock, TextBlock } from '../../../types'
import { usePlotStore } from '../../../store/usePlotStore'

type Assignment = 'first' | 'second' | 'both'

type Props = {
  plotBlock: PlotBlock
  linkedTextBlocks: TextBlock[]
  onClose: () => void
}

function splitAtMidpoint(content: string): [string, string] {
  if (!content) return ['', '']
  const mid = Math.floor(content.length / 2)
  const before = content.lastIndexOf('\n', mid)
  const after = content.indexOf('\n', mid)
  let splitPos: number
  if (before <= 0 && after < 0) {
    splitPos = mid
  } else if (before <= 0) {
    splitPos = after + 1
  } else if (after < 0) {
    splitPos = before + 1
  } else {
    splitPos = (mid - before <= after - mid) ? before + 1 : after + 1
  }
  return [content.slice(0, splitPos).trimEnd(), content.slice(splitPos).trimStart()]
}

export function PlotSplitModal({ plotBlock, linkedTextBlocks, onClose }: Props) {
  const { splitPlotBlock } = usePlotStore()

  const [halves] = useState(() => splitAtMidpoint(plotBlock.content))
  const [firstTitle, setFirstTitle] = useState<string>(
    plotBlock.title ? `${plotBlock.title}（前半）` : ''
  )
  const [secondTitle, setSecondTitle] = useState<string>(
    plotBlock.title ? `${plotBlock.title}（後半）` : ''
  )
  const [firstContent, setFirstContent] = useState(halves[0])
  const [secondContent, setSecondContent] = useState(halves[1])
  const [assignments, setAssignments] = useState<Record<string, Assignment>>(() =>
    Object.fromEntries(linkedTextBlocks.map(tb => [tb.id, 'first' as Assignment]))
  )

  const handleConfirm = () => {
    splitPlotBlock(
      plotBlock.id,
      { title: firstTitle || null, content: firstContent },
      { title: secondTitle || null, content: secondContent },
      assignments
    )
    onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* ヘッダー */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between shrink-0">
          <h2 className="font-semibold text-gray-800 text-sm">プロットブロックを分割</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* 2分割エディタ */}
          <div className="grid grid-cols-2 gap-4">
            {/* 前半 */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-blue-500 uppercase tracking-wider">前半</p>
              <input
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-blue-300"
                placeholder="タイトル（任意）"
                value={firstTitle}
                onChange={e => setFirstTitle(e.target.value)}
              />
              <textarea
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-blue-300 resize-none"
                rows={6}
                value={firstContent}
                onChange={e => setFirstContent(e.target.value)}
                placeholder="前半の内容..."
              />
            </div>

            {/* 後半 */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-orange-500 uppercase tracking-wider">後半</p>
              <input
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-300"
                placeholder="タイトル（任意）"
                value={secondTitle}
                onChange={e => setSecondTitle(e.target.value)}
              />
              <textarea
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-300 resize-none"
                rows={6}
                value={secondContent}
                onChange={e => setSecondContent(e.target.value)}
                placeholder="後半の内容..."
              />
            </div>
          </div>

          {/* 本文ブロック振り分け */}
          {linkedTextBlocks.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">
                紐づく本文ブロックの振り分け
              </p>
              <div className="space-y-2">
                {linkedTextBlocks.map(tb => (
                  <div key={tb.id} className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2">
                    <p className="flex-1 text-xs text-gray-600 truncate">
                      {tb.content.slice(0, 60) || '（空のブロック）'}
                    </p>
                    <div className="flex gap-1 shrink-0">
                      {(['first', 'both', 'second'] as const).map(opt => (
                        <button
                          key={opt}
                          className={`text-xs px-2 py-1 rounded-md transition-colors ${
                            assignments[tb.id] === opt
                              ? opt === 'first'
                                ? 'bg-blue-500 text-white'
                                : opt === 'second'
                                ? 'bg-orange-500 text-white'
                                : 'bg-purple-500 text-white'
                              : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}
                          onClick={() => setAssignments(prev => ({ ...prev, [tb.id]: opt }))}
                        >
                          {opt === 'first' ? '前半' : opt === 'second' ? '後半' : '両方'}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {linkedTextBlocks.length === 0 && (
            <p className="text-xs text-gray-400">紐づく本文ブロックはありません</p>
          )}
        </div>

        {/* フッター */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-2 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-200 rounded-lg"
          >
            キャンセル
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            分割する
          </button>
        </div>
      </div>
    </div>
  )
}
