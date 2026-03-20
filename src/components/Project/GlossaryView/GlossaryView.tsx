import { useState } from 'react'
import { useMemoStore } from '../../../store/useMemoStore'
import { useBlockStore } from '../../../store/useBlockStore'

type Props = { projectId: string }
type Tab = 'glossary' | 'memos'

export function GlossaryView({ projectId }: Props) {
  const { getTerms, addTerm, updateTerm, deleteTerm, getMemosForProject } = useMemoStore()
  const { getBlocks } = useBlockStore()

  const [tab, setTab] = useState<Tab>('glossary')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [newTerm, setNewTerm] = useState('')
  const [search, setSearch] = useState('')

  const terms = getTerms(projectId)
  const memos = getMemosForProject(projectId)
  const blocks = getBlocks(projectId)

  const filtered = search.trim()
    ? terms.filter(t => t.term.includes(search) || t.definition.includes(search))
    : terms

  const selected = terms.find(t => t.id === selectedId)

  const handleAdd = () => {
    if (!newTerm.trim()) return
    const id = addTerm(projectId, newTerm.trim())
    setSelectedId(id)
    setNewTerm('')
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* タブ */}
      <div className="flex items-center px-4 py-2 border-b border-gray-200 bg-white shrink-0">
        <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
          {(['glossary', 'memos'] as const).map(t => (
            <button
              key={t}
              className={`px-3 py-1 text-xs rounded-md transition-colors ${
                tab === t
                  ? 'bg-white text-gray-800 shadow-sm font-medium'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setTab(t)}
            >
              {t === 'glossary' ? `用語集 (${terms.length})` : `メモ一覧 (${memos.length})`}
            </button>
          ))}
        </div>
      </div>

      {/* 用語集 */}
      {tab === 'glossary' && (
        <div className="flex flex-1 overflow-hidden">
          {/* 左: 用語一覧 */}
          <div className="w-56 shrink-0 flex flex-col border-r border-gray-200 bg-white">
            {/* 検索 */}
            <div className="px-3 py-2 border-b border-gray-100">
              <input
                className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-gray-400"
                placeholder="検索..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            {/* 追加フォーム */}
            <div className="px-3 py-2 border-b border-gray-100">
              <div className="flex gap-1">
                <input
                  className="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-gray-400"
                  placeholder="用語を追加..."
                  value={newTerm}
                  onChange={e => setNewTerm(e.target.value)}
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

            {/* 一覧 */}
            <div className="flex-1 overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <p className="text-xs text-gray-400 px-3 py-4 text-center">
                  {search ? '一致する用語がありません' : '用語を追加してください'}
                </p>
              ) : (
                filtered.map(term => (
                  <div
                    key={term.id}
                    className={`group flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors ${
                      selectedId === term.id ? 'bg-gray-100' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedId(term.id)}
                  >
                    <span className="flex-1 text-xs text-gray-700 truncate font-medium">{term.term}</span>
                    {term.definition && (
                      <span className="text-xs text-gray-400 truncate max-w-[60px]">{term.definition}</span>
                    )}
                    <button
                      className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-xs shrink-0"
                      onClick={e => { e.stopPropagation(); deleteTerm(term.id) }}
                    >
                      ✕
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 右: 用語詳細 */}
          <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
            {!selected ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <p className="text-sm font-medium">用語を選択</p>
                <p className="text-xs mt-1">左の用語をクリックすると詳細を編集できます</p>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                {/* 用語名 */}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">用語</label>
                  <input
                    className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-gray-400 bg-white font-medium"
                    value={selected.term}
                    onChange={e => updateTerm(selected.id, { term: e.target.value })}
                  />
                </div>

                {/* 定義 */}
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">定義・説明</label>
                  <textarea
                    className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-gray-400 bg-white resize-none leading-relaxed"
                    rows={6}
                    placeholder="この用語の意味・説明を入力..."
                    value={selected.definition}
                    onChange={e => updateTerm(selected.id, { definition: e.target.value })}
                  />
                </div>

                {/* 本文内の使用箇所 */}
                <div>
                  <label className="text-xs text-gray-500 mb-2 block">本文内の使用箇所</label>
                  {(() => {
                    const matches = blocks
                      .filter(b => b.content.includes(selected.term))
                      .map(b => {
                        const idx = b.content.indexOf(selected.term)
                        return {
                          id: b.id,
                          excerpt: b.content.slice(Math.max(0, idx - 15), idx + selected.term.length + 15),
                        }
                      })
                    return matches.length === 0 ? (
                      <p className="text-xs text-gray-400">本文中に「{selected.term}」は見つかりませんでした</p>
                    ) : (
                      <div className="space-y-1">
                        {matches.map(m => (
                          <div key={m.id} className="text-xs text-gray-600 bg-white border border-gray-200 rounded-lg px-3 py-2">
                            …{m.excerpt.replace(selected.term, `【${selected.term}】`)}…
                          </div>
                        ))}
                      </div>
                    )
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* メモ一覧 */}
      {tab === 'memos' && (
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2 bg-gray-50">
          {memos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <p className="text-sm font-medium">メモがありません</p>
              <p className="text-xs mt-1">本文ビューの 💬 ボタンからメモを追加できます</p>
            </div>
          ) : (
            memos.map(memo => {
              const block = blocks.find(b => b.id === memo.text_block_id)
              const isRanged = memo.range_start > 0 || (block && memo.range_end < block.content.length)
              return (
                <div key={memo.id} className="bg-white rounded-xl border border-yellow-200 p-4">
                  <p className="text-sm text-gray-800 leading-relaxed">{memo.content}</p>
                  {block && (
                    <p className="text-xs text-gray-400 border-t border-gray-100 pt-2 mt-2">
                      {isRanged
                        ? `「${block.content.slice(memo.range_start, memo.range_end).slice(0, 30)}…」`
                        : `ブロック: ${block.content.slice(0, 40)}…`}
                    </p>
                  )}
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
