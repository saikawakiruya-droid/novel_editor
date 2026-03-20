import { useState } from 'react'
import { useCharacterStore, CHARACTER_COLORS } from '../../../store/useCharacterStore'
import { useBlockStore } from '../../../store/useBlockStore'
import { useImageStore } from '../../../store/useImageStore'
import { HighlightedText } from './HighlightedText'
import { ImageThumbnail } from '../../common/ImageThumbnail'
import { CharacterRelationGraph } from './CharacterRelationGraph'

type Props = { projectId: string }
type CharViewMode = 'list' | 'relation'

export function CharacterView({ projectId }: Props) {
  const {
    getCharacters, addCharacter, updateCharacter, archiveCharacter,
    parseDialoguesFromBlocks, getTagsForCharacter, getTagsForBlock,
  } = useCharacterStore()
  const { getBlocks } = useBlockStore()
  const { getImage } = useImageStore()

  const [selectedCharId, setSelectedCharId] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [parseMsg, setParseMsg] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<CharViewMode>('list')

  const characters = getCharacters(projectId)
  const blocks = getBlocks(projectId)

  const selectedChar = characters.find(c => c.id === selectedCharId)

  // 選択キャラのセリフタグ → 対応ブロックとテキストを取得
  const charTags = selectedCharId ? getTagsForCharacter(selectedCharId) : []
  const dialogueItems = charTags.map(tag => {
    const block = blocks.find(b => b.id === tag.text_block_id)
    if (!block) return null
    return {
      tag,
      block,
      dialogue: block.content.slice(tag.range_start, tag.range_end),
    }
  }).filter(Boolean) as { tag: (typeof charTags)[0]; block: ReturnType<typeof getBlocks>[0]; dialogue: string }[]

  const handleParse = () => {
    parseDialoguesFromBlocks(projectId, blocks)
    const total = blocks.reduce((sum, b) => {
      const tags = getTagsForBlock(b.id)
      return sum + tags.length
    }, 0)
    setParseMsg(`解析完了 — ${total} 件のセリフを検出しました`)
    setTimeout(() => setParseMsg(null), 3000)
  }

  const handleAdd = () => {
    if (!newName.trim()) return
    const id = addCharacter(projectId, newName.trim())
    setSelectedCharId(id)
    setNewName('')
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* ツールバー */}
      <div className="flex items-center px-4 py-2 border-b border-gray-200 bg-white shrink-0">
        <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
          {(['list', 'relation'] as const).map(mode => (
            <button
              key={mode}
              className={`px-3 py-1 text-xs rounded-md transition-colors ${
                viewMode === mode
                  ? 'bg-white text-gray-800 shadow-sm font-medium'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setViewMode(mode)}
            >
              {mode === 'list' ? 'キャラクター' : '関係図'}
            </button>
          ))}
        </div>
      </div>

      {/* 関係図ビュー */}
      {viewMode === 'relation' && (
        <CharacterRelationGraph projectId={projectId} />
      )}

      {/* キャラクター一覧ビュー */}
      {viewMode === 'list' && (
      <div className="flex flex-1 overflow-hidden">
      {/* 左: キャラクター一覧 */}
      <div className="w-60 shrink-0 flex flex-col border-r border-gray-200 bg-white">
        <div className="px-3 py-3 border-b border-gray-100">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">キャラクター</span>
        </div>

        {/* キャラ追加フォーム */}
        <div className="px-3 py-2 border-b border-gray-100">
          <div className="flex gap-1">
            <input
              className="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-gray-400"
              placeholder="キャラクター名"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
            />
            <button
              className="px-2 py-1.5 bg-gray-800 hover:bg-gray-700 text-white text-xs rounded-lg"
              onClick={handleAdd}
            >
              追加
            </button>
          </div>
        </div>

        {/* キャラ一覧 */}
        <div className="flex-1 overflow-y-auto py-1">
          {characters.map(c => (
            <div
              key={c.id}
              className={`group flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors ${
                selectedCharId === c.id ? 'bg-gray-100' : 'hover:bg-gray-50'
              }`}
              onClick={() => setSelectedCharId(prev => prev === c.id ? null : c.id)}
            >
              {/* アバター: 画像があればサムネイル、なければカラードット */}
              <div className="shrink-0">
                {c.image_id && getImage(c.image_id) ? (
                  <ImageThumbnail
                    imageId={c.image_id}
                    dataUrl={getImage(c.image_id)!.url}
                    category="character"
                    size="sm"
                  />
                ) : (
                  <div
                    className="w-6 h-6 rounded-full border-2 border-white shadow"
                    style={{ backgroundColor: c.color }}
                  />
                )}
              </div>

              {editingId === c.id ? (
                <input
                  autoFocus
                  className="flex-1 text-xs bg-transparent outline-none border-b border-gray-300"
                  value={c.name}
                  onChange={e => updateCharacter(c.id, { name: e.target.value })}
                  onBlur={() => setEditingId(null)}
                  onKeyDown={e => e.key === 'Enter' && setEditingId(null)}
                  onClick={e => e.stopPropagation()}
                />
              ) : (
                <span
                  className="flex-1 text-xs text-gray-700 truncate"
                  onDoubleClick={() => setEditingId(c.id)}
                >
                  {c.name}
                </span>
              )}

              {/* セリフ件数バッジ */}
              {(() => {
                const count = getTagsForCharacter(c.id).length
                return count > 0 ? (
                  <span className="text-xs text-gray-400">{count}</span>
                ) : null
              })()}

              <button
                className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-xs"
                onClick={e => { e.stopPropagation(); archiveCharacter(c.id) }}
              >
                ✕
              </button>
            </div>
          ))}

          {characters.length === 0 && (
            <p className="text-xs text-gray-400 px-3 py-4 text-center">
              キャラクターを追加してください
            </p>
          )}
        </div>

        {/* カラーパレット（選択中キャラ用） */}
        {selectedChar && (
          <div className="px-3 py-2 border-t border-gray-100">
            <p className="text-xs text-gray-400 mb-1.5">{selectedChar.name} の色</p>
            <div className="flex gap-1 flex-wrap">
              {CHARACTER_COLORS.map(color => (
                <button
                  key={color}
                  className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-110 ${
                    selectedChar.color === color ? 'border-gray-600 scale-110' : 'border-white shadow'
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => updateCharacter(selectedChar.id, { color })}
                />
              ))}
            </div>
          </div>
        )}

        {/* 自動解析ボタン */}
        <div className="px-3 py-2 border-t border-gray-100">
          <button
            className="w-full py-2 text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
            onClick={handleParse}
          >
            「セリフ」（名前） を自動解析
          </button>
          {parseMsg && (
            <p className="text-xs text-green-600 mt-1 text-center">{parseMsg}</p>
          )}
        </div>
      </div>

      {/* 右: 選択キャラの詳細 + セリフ一覧 */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
        {!selectedChar ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <p className="text-sm font-medium">キャラクターを選択</p>
            <p className="text-xs mt-1">左のキャラクターをクリックするとセリフ一覧が表示されます</p>
          </div>
        ) : (
          <>
            {/* キャラ情報ヘッダー */}
            <div className="px-5 py-3 bg-white border-b border-gray-200 shrink-0 flex items-center gap-3">
              {selectedChar.image_id && getImage(selectedChar.image_id) ? (
                <ImageThumbnail
                  imageId={selectedChar.image_id}
                  dataUrl={getImage(selectedChar.image_id)!.url}
                  category="character"
                  size="md"
                />
              ) : (
                <div className="w-8 h-8 rounded-full shrink-0" style={{ backgroundColor: selectedChar.color }} />
              )}
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{selectedChar.name}</p>
                <p className="text-xs text-gray-400">セリフ {dialogueItems.length} 件</p>
              </div>
              <textarea
                className="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none resize-none focus:border-gray-400 max-w-xs"
                rows={2}
                placeholder="キャラクター説明（任意）"
                value={selectedChar.description ?? ''}
                onChange={e => updateCharacter(selectedChar.id, { description: e.target.value || null })}
              />
            </div>

            {/* セリフ一覧（ハイライト付き） */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {dialogueItems.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <p className="text-sm">セリフが検出されていません</p>
                  <p className="text-xs mt-1">
                    本文に <code className="bg-gray-100 px-1 rounded">「セリフ」（{selectedChar.name}）</code> 形式で記述後、「自動解析」を実行してください
                  </p>
                </div>
              ) : (
                dialogueItems.map(({ tag, block, dialogue }) => (
                  <div key={tag.id} className="bg-white rounded-xl border border-gray-200 p-4">
                    {/* セリフ（ハイライト） */}
                    <p className="text-sm leading-relaxed mb-2">
                      <HighlightedText
                        text={dialogue}
                        tags={[{ ...tag, range_start: 0, range_end: dialogue.length }]}
                        characters={characters}
                      />
                    </p>
                    {/* 出典ブロック（コンテキスト） */}
                    <p className="text-xs text-gray-400 border-t border-gray-100 pt-2">
                      ブロック: {block.content.slice(0, 50)}{block.content.length > 50 ? '…' : ''}
                    </p>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
      </div>
      )}
    </div>
  )
}
