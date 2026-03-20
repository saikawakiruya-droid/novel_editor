import { useMemo } from 'react'
import { useCharacterStore } from '../../../store/useCharacterStore'
import { useBlockStore } from '../../../store/useBlockStore'

type Props = { projectId: string }

export function CharacterRelationGraph({ projectId }: Props) {
  const { getCharacters, getTagsForBlock, dialogueTags } = useCharacterStore()
  const { getBlocks } = useBlockStore()

  const characters = getCharacters(projectId)
  const blocks = getBlocks(projectId)

  // キャラクターごとのセリフ件数
  const dialogueCountMap = useMemo(() => {
    const map = new Map<string, number>()
    dialogueTags.forEach(tag => {
      const char = characters.find(c => c.id === tag.character_id)
      if (char) map.set(char.id, (map.get(char.id) ?? 0) + 1)
    })
    return map
  }, [dialogueTags, characters])

  // 同一ブロック内で共起するキャラクターのエッジを集計
  const edges = useMemo(() => {
    const edgeMap = new Map<string, number>()
    blocks.forEach(block => {
      const tags = getTagsForBlock(block.id)
      const charIds = [...new Set(tags.map(t => t.character_id))]
      for (let i = 0; i < charIds.length; i++) {
        for (let j = i + 1; j < charIds.length; j++) {
          const key = [charIds[i], charIds[j]].sort().join('---')
          edgeMap.set(key, (edgeMap.get(key) ?? 0) + 1)
        }
      }
    })
    return Array.from(edgeMap.entries()).map(([key, count]) => {
      const [from, to] = key.split('---')
      return { from, to, count }
    })
  }, [blocks, dialogueTags])

  // 円形レイアウト
  const SVG_SIZE = 400
  const cx = SVG_SIZE / 2
  const cy = SVG_SIZE / 2
  const layoutRadius = characters.length <= 1 ? 0 : 140

  const nodePositions = characters.map((char, i) => {
    const angle =
      characters.length === 1
        ? 0
        : (2 * Math.PI * i) / characters.length - Math.PI / 2
    return {
      id: char.id,
      x: cx + layoutRadius * Math.cos(angle),
      y: cy + layoutRadius * Math.sin(angle),
      char,
    }
  })

  const getPos = (id: string) => nodePositions.find(n => n.id === id)

  if (characters.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
        <p className="text-sm font-medium">キャラクターがいません</p>
        <p className="text-xs">「キャラクター」タブでキャラクターを追加してください</p>
      </div>
    )
  }

  const maxEdgeCount = Math.max(...edges.map(e => e.count), 1)

  return (
    <div className="flex-1 flex flex-col items-center justify-center overflow-hidden p-4">
      <svg
        width={SVG_SIZE}
        height={SVG_SIZE}
        viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
        className="max-w-full max-h-full"
      >
        {/* エッジ（共起関係） */}
        {edges.map(({ from, to, count }) => {
          const a = getPos(from)
          const b = getPos(to)
          if (!a || !b) return null
          const opacity = 0.3 + (count / maxEdgeCount) * 0.5
          return (
            <line
              key={`${from}-${to}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#9ca3af"
              strokeWidth={Math.max(1, Math.min(5, count))}
              opacity={opacity}
            />
          )
        })}

        {/* ノード（キャラクター） */}
        {nodePositions.map(({ id, x, y, char }) => {
          const count = dialogueCountMap.get(id) ?? 0
          const r = Math.max(20, Math.min(30, 20 + count * 0.5))

          return (
            <g key={id}>
              <circle
                cx={x}
                cy={y}
                r={r}
                fill={char.color}
                opacity={0.85}
                stroke="white"
                strokeWidth={2}
              />
              {count > 0 && (
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fill="white"
                  fontWeight="bold"
                >
                  {count}
                </text>
              )}
              <text
                x={x}
                y={y + r + 13}
                textAnchor="middle"
                fontSize="11"
                fill="#374151"
                fontWeight="500"
              >
                {char.name}
              </text>
            </g>
          )
        })}
      </svg>

      {/* 凡例 */}
      <div className="text-xs text-gray-400 text-center mt-2 space-y-0.5">
        <p>円の大きさ: セリフ件数　線の太さ: 同一ブロック内の共演回数</p>
        {edges.length === 0 && (
          <p className="text-gray-300">セリフを自動解析すると共演関係が表示されます</p>
        )}
      </div>
    </div>
  )
}
