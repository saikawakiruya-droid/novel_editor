import { useState } from 'react'
import { useBlockStore } from '../../../store/useBlockStore'

type Props = { projectId: string }

// chronological_time の文字列をソートキーとして使う
// 数値が含まれていればその値で、なければ末尾扱い
const parseTimeKey = (t: string | null): string => {
  if (!t) return '\uffff' // null は末尾
  return t
}

export function CompareView({ projectId }: Props) {
  const { getBlocks, getScenes } = useBlockStore()
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const blocks = getBlocks(projectId)
  const scenes = getScenes(projectId)

  // ストーリー順（order_index 順 = 既存の並び）
  const storyOrder = [...blocks]

  // 時系列順（chronological_time でソート、nullは末尾）
  const chronoOrder = [...blocks].sort((a, b) =>
    parseTimeKey(a.chronological_time).localeCompare(parseTimeKey(b.chronological_time), 'ja')
  )

  const getScene = (sceneId: string | null) => scenes.find(s => s.id === sceneId)

  const BlockCard = ({ block, side }: { block: typeof blocks[0]; side: 'story' | 'chrono' }) => {
    const scene = getScene(block.scene_id)
    const isHovered = hoveredId === block.id
    const otherSideIdx = side === 'story'
      ? chronoOrder.findIndex(b => b.id === block.id)
      : storyOrder.findIndex(b => b.id === block.id)

    return (
      <div
        className={`rounded-xl border p-3 transition-all cursor-default ${
          isHovered
            ? 'border-amber-300 bg-amber-50 shadow-md'
            : 'border-gray-200 bg-white hover:border-gray-300'
        }`}
        onMouseEnter={() => setHoveredId(block.id)}
        onMouseLeave={() => setHoveredId(null)}
      >
        {/* ヘッダー */}
        <div className="flex items-center gap-2 mb-2">
          {scene?.color && (
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: scene.color }} />
          )}
          {scene && (
            <span className="text-xs text-gray-500">{scene.title}</span>
          )}
          {block.chronological_time && (
            <span className="ml-auto text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded">
              {block.chronological_time}
            </span>
          )}
          {!block.chronological_time && side === 'chrono' && (
            <span className="ml-auto text-xs text-gray-300">時刻未設定</span>
          )}
          {/* 対応する反対側の位置 */}
          <span className={`text-xs rounded px-1.5 py-0.5 ${
            isHovered ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-400'
          }`}>
            {side === 'story' ? `時系列 #${otherSideIdx + 1}` : `物語 #${otherSideIdx + 1}`}
          </span>
        </div>

        {/* 本文プレビュー */}
        <p className="text-sm text-gray-700 leading-relaxed line-clamp-4 whitespace-pre-wrap">
          {block.content || <span className="text-gray-300">（空のブロック）</span>}
        </p>

        <div className="text-right text-xs text-gray-300 mt-1">
          {block.content.length.toLocaleString()} 字
        </div>
      </div>
    )
  }

  const noTimeBlocks = blocks.filter(b => !b.chronological_time).length

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* 説明バー */}
      <div className="flex items-center gap-4 px-4 py-2 bg-white border-b border-gray-200 shrink-0 text-xs text-gray-500">
        <span>ホバーで対応ブロックをハイライト表示します</span>
        {noTimeBlocks > 0 && (
          <span className="text-amber-600">
            ⚠ {noTimeBlocks} ブロックに作中日時が未設定（時系列の末尾に表示）
          </span>
        )}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* 左列: ストーリー順 */}
        <div className="flex-1 flex flex-col overflow-hidden border-r border-gray-200">
          <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 shrink-0">
            <span className="text-xs font-semibold text-gray-600">ストーリー順（読者が読む順）</span>
            <span className="ml-2 text-xs text-gray-400">{storyOrder.length} ブロック</span>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
            {storyOrder.map(block => (
              <BlockCard key={block.id} block={block} side="story" />
            ))}
            {storyOrder.length === 0 && (
              <p className="text-center text-sm text-gray-400 py-12">本文ブロックがありません</p>
            )}
          </div>
        </div>

        {/* 右列: 時系列順 */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 shrink-0">
            <span className="text-xs font-semibold text-gray-600">時系列順（作中の時間順）</span>
            <span className="ml-2 text-xs text-gray-400">{chronoOrder.length} ブロック</span>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
            {chronoOrder.map(block => (
              <BlockCard key={block.id} block={block} side="chrono" />
            ))}
            {chronoOrder.length === 0 && (
              <p className="text-center text-sm text-gray-400 py-12">本文ブロックがありません</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
