import { useState } from 'react'
import { useDraftStore } from '../../../store/useDraftStore'
import { useBlockStore } from '../../../store/useBlockStore'

type Props = {
  projectId: string
  initialBlockId?: string | null
}

export function DraftView({ projectId, initialBlockId }: Props) {
  const { drafts, addVersion, adoptVersion, deleteDraft, updateNote, getBlockDrafts } = useDraftStore()
  const { getBlocks } = useBlockStore()

  const blocks = getBlocks(projectId)

  // 草稿が存在するブロックのみ抽出
  const blocksWithDraft = blocks.filter(b =>
    drafts.some(d => d.text_block_id === b.id)
  )

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    initialBlockId ?? (blocksWithDraft[0]?.id ?? null)
  )
  const [newVersionContent, setNewVersionContent] = useState('')
  const [newVersionNote, setNewVersionNote] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)

  const selectedBlock = blocks.find(b => b.id === selectedBlockId)
  const blockDrafts = selectedBlockId ? getBlockDrafts(selectedBlockId) : []

  const handleAddVersion = () => {
    if (!selectedBlockId || !newVersionContent.trim()) return
    addVersion(selectedBlockId, newVersionContent, newVersionNote || undefined)
    setNewVersionContent('')
    setNewVersionNote('')
    setShowAddForm(false)
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* 左: 草稿があるブロック一覧 */}
      <div className="w-56 shrink-0 flex flex-col border-r border-gray-200 bg-white">
        <div className="px-3 py-3 border-b border-gray-100">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            草稿あり ({blocksWithDraft.length})
          </span>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {blocksWithDraft.length === 0 ? (
            <div className="px-3 py-8 text-center text-gray-400 text-xs">
              <p>草稿がありません</p>
              <p className="mt-1">本文ビューのブロックで「📝 草稿を作成」を押してください</p>
            </div>
          ) : (
            blocksWithDraft.map(b => {
              const versionCount = getBlockDrafts(b.id).length
              const isSelected = b.id === selectedBlockId
              return (
                <button
                  key={b.id}
                  className={`w-full text-left px-3 py-2.5 transition-colors border-l-2 ${
                    isSelected
                      ? 'border-amber-400 bg-amber-50'
                      : 'border-transparent hover:bg-gray-50'
                  }`}
                  onClick={() => { setSelectedBlockId(b.id); setShowAddForm(false) }}
                >
                  <p className="text-xs text-gray-700 line-clamp-2">
                    {b.content.slice(0, 60) || '（空のブロック）'}
                  </p>
                  <p className="text-xs text-amber-500 mt-0.5">{versionCount} バージョン</p>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* 右: 選択ブロックの草稿管理 */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
        {!selectedBlock ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            左のブロックを選択してください
          </div>
        ) : (
          <>
            {/* ヘッダー */}
            <div className="px-5 py-3 bg-white border-b border-gray-200 shrink-0">
              <p className="text-xs font-semibold text-gray-700 mb-0.5">現在の本文</p>
              <p className="text-xs text-gray-500 line-clamp-2">
                {selectedBlock.content || '（空のブロック）'}
              </p>
            </div>

            {/* バージョン一覧 */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {blockDrafts.map(draft => (
                <div
                  key={draft.id}
                  className={`bg-white rounded-xl border p-4 transition-all ${
                    draft.is_active ? 'border-amber-300 shadow-md' : 'border-gray-200'
                  }`}
                >
                  {/* バージョンヘッダー */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      draft.is_active
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      v{draft.version}
                      {draft.is_active && ' (採用中)'}
                    </span>

                    {draft.range_start !== null && draft.range_end !== null && (
                      <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded">
                        範囲指定: {draft.range_start}〜{draft.range_end}字目
                      </span>
                    )}

                    <span className="ml-auto text-xs text-gray-400">
                      {new Date(draft.created_at).toLocaleDateString('ja-JP')}
                    </span>
                  </div>

                  {/* 草稿本文 */}
                  <textarea
                    className="w-full text-sm leading-relaxed outline-none resize-none bg-gray-50 rounded-lg px-3 py-2 border border-gray-100 focus:border-gray-300"
                    value={draft.content}
                    onChange={e => {
                      useDraftStore.getState().drafts
                      // 直接更新（store の updateNote は note 用なので content は set で更新）
                      useDraftStore.setState(state => ({
                        drafts: state.drafts.map(d =>
                          d.id === draft.id ? { ...d, content: e.target.value } : d
                        ),
                      }))
                    }}
                    rows={Math.max(3, draft.content.split('\n').length + 1)}
                  />

                  {/* メモ */}
                  <input
                    className="w-full mt-2 text-xs text-gray-500 bg-transparent outline-none border-b border-gray-100 focus:border-gray-300 pb-0.5"
                    placeholder="メモ（改稿理由など）"
                    value={draft.note ?? ''}
                    onChange={e => updateNote(draft.id, e.target.value)}
                  />

                  {/* アクション */}
                  <div className="flex items-center gap-2 mt-3">
                    {!draft.is_active && (
                      <button
                        className="px-3 py-1.5 text-xs bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors"
                        onClick={() => adoptVersion(draft.id)}
                      >
                        この版を採用
                      </button>
                    )}
                    <button
                      className="px-3 py-1.5 text-xs text-gray-400 hover:text-red-500 transition-colors ml-auto"
                      onClick={() => deleteDraft(draft.id)}
                    >
                      削除
                    </button>
                  </div>
                </div>
              ))}

              {/* 新バージョン追加 */}
              {showAddForm ? (
                <div className="bg-white rounded-xl border border-dashed border-amber-300 p-4">
                  <p className="text-xs font-medium text-gray-600 mb-2">新しいバージョンを追加</p>
                  <textarea
                    autoFocus
                    className="w-full text-sm leading-relaxed outline-none resize-none bg-gray-50 rounded-lg px-3 py-2 border border-gray-200 focus:border-amber-300"
                    placeholder="書き直し案を入力..."
                    value={newVersionContent}
                    onChange={e => setNewVersionContent(e.target.value)}
                    rows={4}
                  />
                  <input
                    className="w-full mt-2 text-xs text-gray-500 bg-transparent outline-none border-b border-gray-100 focus:border-gray-300 pb-0.5"
                    placeholder="メモ（任意）"
                    value={newVersionNote}
                    onChange={e => setNewVersionNote(e.target.value)}
                  />
                  <div className="flex gap-2 mt-3">
                    <button
                      className="px-3 py-1.5 text-xs bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors"
                      onClick={handleAddVersion}
                    >
                      追加
                    </button>
                    <button
                      className="px-3 py-1.5 text-xs text-gray-400 hover:text-gray-700 transition-colors"
                      onClick={() => { setShowAddForm(false); setNewVersionContent(''); setNewVersionNote('') }}
                    >
                      キャンセル
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="w-full py-3 border-2 border-dashed border-amber-200 rounded-xl text-sm text-amber-400 hover:border-amber-300 hover:text-amber-600 transition-colors"
                  onClick={() => {
                    setNewVersionContent(selectedBlock.content)
                    setShowAddForm(true)
                  }}
                >
                  + 新しいバージョンを追加
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
