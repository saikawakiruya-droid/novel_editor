import type { DialogueTag, Character } from '../../../types'

type Props = {
  text: string
  tags: DialogueTag[]
  characters: Character[]
  // フィルタするキャラID（null = 全員表示）
  focusCharacterId?: string | null
}

type Segment = { text: string; tag?: DialogueTag; character?: Character }

// テキストをタグ位置で分割してセグメント配列を生成
function buildSegments(text: string, tags: DialogueTag[], characters: Character[]): Segment[] {
  if (tags.length === 0) return [{ text }]

  // 範囲でソート
  const sorted = [...tags].sort((a, b) => a.range_start - b.range_start)
  const segments: Segment[] = []
  let cursor = 0

  for (const tag of sorted) {
    if (tag.range_start > cursor) {
      segments.push({ text: text.slice(cursor, tag.range_start) })
    }
    const character = characters.find(c => c.id === tag.character_id)
    segments.push({
      text: text.slice(tag.range_start, tag.range_end),
      tag,
      character,
    })
    cursor = tag.range_end
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) })
  }

  return segments
}

export function HighlightedText({ text, tags, characters, focusCharacterId }: Props) {
  // フィルタ: 特定キャラのみ表示する場合、他キャラのタグを除外
  const visibleTags = focusCharacterId
    ? tags.filter(t => t.character_id === focusCharacterId)
    : tags

  const segments = buildSegments(text, visibleTags, characters)

  return (
    <span className="whitespace-pre-wrap">
      {segments.map((seg, i) => {
        if (!seg.tag || !seg.character) {
          return <span key={i}>{seg.text}</span>
        }
        // ハイライト表示
        return (
          <mark
            key={i}
            className="rounded px-0.5 not-italic"
            style={{
              backgroundColor: seg.character.color + '33', // 20% opacity
              borderBottom: `2px solid ${seg.character.color}`,
            }}
            title={seg.character.name}
          >
            {seg.text}
          </mark>
        )
      })}
    </span>
  )
}
