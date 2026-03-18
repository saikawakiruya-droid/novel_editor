import { useRef, useState } from 'react'
import { useImageStore } from '../../../store/useImageStore'
import { useCharacterStore } from '../../../store/useCharacterStore'
import { usePlotStore } from '../../../store/usePlotStore'
import { ImageThumbnail } from '../../common/ImageThumbnail'
import type { ImageCategory } from '../../../types'

type Props = { projectId: string }

const CATEGORIES: { value: ImageCategory; label: string }[] = [
  { value: 'character', label: '人物' },
  { value: 'landscape', label: '風景' },
  { value: 'building', label: '建造物' },
  { value: 'other', label: 'その他' },
]

export function ImageView({ projectId }: Props) {
  const { getImages, addImage, updateImage, deleteImage } = useImageStore()
  const { getCharacters, updateCharacter } = useCharacterStore()
  const { getPlotBlocks, updatePlotBlock } = usePlotStore()

  const [filterCat, setFilterCat] = useState<ImageCategory | 'all'>('all')
  const [uploading, setUploading] = useState(false)
  const [uploadCat, setUploadCat] = useState<ImageCategory>('character')
  const [uploadCaption, setUploadCaption] = useState('')
  const [assignTarget, setAssignTarget] = useState<string | null>(null)
  const [sidePanelOpen, setSidePanelOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const images = getImages(projectId)
  const characters = getCharacters(projectId)
  const plotBlocks = getPlotBlocks(projectId)

  const filtered = filterCat === 'all' ? images : images.filter(img => img.category === filterCat)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      await addImage(projectId, file, uploadCat, uploadCaption || undefined)
      setUploadCaption('')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* スマホ: オーバーレイ */}
      {sidePanelOpen && (
        <div
          className="fixed inset-0 z-10 bg-black/20 sm:hidden"
          onClick={() => setSidePanelOpen(false)}
        />
      )}

      {/* 左: アップロード + フィルタ（スマホ: 折りたたみ） */}
      <div className={`shrink-0 flex flex-col border-r border-gray-200 bg-white transition-all duration-200 ${
        sidePanelOpen ? 'w-56 z-20 relative' : 'w-0 overflow-hidden'
      } sm:w-56`}>
        <div className="px-3 py-3 border-b border-gray-100">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">画像ライブラリ</span>
        </div>

        {/* アップロード */}
        <div className="px-3 py-3 border-b border-gray-100 space-y-2">
          <p className="text-xs font-medium text-gray-500">アップロード</p>
          <select
            className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-gray-400"
            value={uploadCat}
            onChange={e => setUploadCat(e.target.value as ImageCategory)}
          >
            {CATEGORIES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <input
            className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-gray-400"
            placeholder="キャプション（任意）"
            value={uploadCaption}
            onChange={e => setUploadCaption(e.target.value)}
          />
          <button
            className="w-full py-1.5 text-xs bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? '処理中...' : '画像を選択'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* カテゴリフィルタ */}
        <div className="px-3 py-3 space-y-0.5">
          <p className="text-xs font-medium text-gray-500 mb-1.5">カテゴリ</p>
          {(['all', ...CATEGORIES.map(c => c.value)] as const).map(cat => (
            <button
              key={cat}
              className={`w-full text-left text-xs px-2 py-1.5 rounded-lg transition-colors ${
                filterCat === cat ? 'bg-gray-100 text-gray-800 font-medium' : 'text-gray-500 hover:bg-gray-50'
              }`}
              onClick={() => setFilterCat(cat as typeof filterCat)}
            >
              {cat === 'all' ? 'すべて' : CATEGORIES.find(c => c.value === cat)?.label}
              <span className="ml-1 text-gray-400">
                ({cat === 'all' ? images.length : images.filter(i => i.category === cat).length})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 右: 画像グリッド */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-50 min-w-0">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <p className="text-sm">画像がありません</p>
            <p className="text-xs mt-1">左のパネルから画像をアップロードしてください</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5">
            {/* スマホ: サイドパネルトグル */}
            <button
              className="sm:hidden mb-3 px-3 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100"
              onClick={() => setSidePanelOpen(v => !v)}
            >
              ☰ アップロード・フィルタ
            </button>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-4">
              {filtered.map(img => (
                <div
                  key={img.id}
                  className="bg-white rounded-xl border border-gray-200 p-3 space-y-2 group"
                >
                  {/* サムネイル */}
                  <div className="flex justify-center">
                    <ImageThumbnail imageId={img.id} dataUrl={img.url} category={img.category} size="lg" />
                  </div>

                  {/* キャプション編集 */}
                  <input
                    className="w-full text-xs border border-gray-100 rounded px-1.5 py-1 outline-none focus:border-gray-300"
                    placeholder="キャプション"
                    value={img.caption ?? ''}
                    onChange={e => updateImage(img.id, { caption: e.target.value || null })}
                  />

                  {/* カテゴリ変更 */}
                  <select
                    className="w-full text-xs border border-gray-100 rounded px-1.5 py-1 outline-none focus:border-gray-300"
                    value={img.category}
                    onChange={e => updateImage(img.id, { category: e.target.value as ImageCategory })}
                  >
                    {CATEGORIES.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>

                  {/* 紐付け */}
                  <div className="relative">
                    <button
                      className="w-full text-xs py-1 rounded border border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-700 transition-colors"
                      onClick={() => setAssignTarget(prev => prev === img.id ? null : img.id)}
                    >
                      紐付け先を設定
                    </button>
                    {assignTarget === img.id && (
                      <div className="absolute bottom-full mb-1 left-0 right-0 z-20 bg-white rounded-lg shadow-xl border border-gray-200 py-1 max-h-48 overflow-y-auto">
                        {characters.length > 0 && (
                          <>
                            <p className="text-[10px] text-gray-400 px-2 py-1 border-b border-gray-100">キャラクター</p>
                            {characters.map(c => (
                              <button
                                key={c.id}
                                className={`w-full text-left text-xs px-3 py-1.5 hover:bg-gray-50 flex items-center gap-2 ${
                                  c.image_id === img.id ? 'text-blue-600' : 'text-gray-700'
                                }`}
                                onClick={() => {
                                  updateCharacter(c.id, { image_id: c.image_id === img.id ? null : img.id })
                                  setAssignTarget(null)
                                }}
                              >
                                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                                {c.name}
                                {c.image_id === img.id && <span className="ml-auto text-blue-400">✓</span>}
                              </button>
                            ))}
                          </>
                        )}
                        {plotBlocks.length > 0 && (
                          <>
                            <p className="text-[10px] text-gray-400 px-2 py-1 border-b border-gray-100 mt-1">プロット</p>
                            {plotBlocks.map(pb => (
                              <button
                                key={pb.id}
                                className={`w-full text-left text-xs px-3 py-1.5 hover:bg-gray-50 truncate ${
                                  pb.image_id === img.id ? 'text-blue-600' : 'text-gray-700'
                                }`}
                                onClick={() => {
                                  updatePlotBlock(pb.id, { image_id: pb.image_id === img.id ? null : img.id })
                                  setAssignTarget(null)
                                }}
                              >
                                {pb.title || pb.content.slice(0, 24) || '（無題）'}
                                {pb.image_id === img.id && <span className="ml-2 text-blue-400">✓</span>}
                              </button>
                            ))}
                          </>
                        )}
                        {characters.length === 0 && plotBlocks.length === 0 && (
                          <p className="text-xs text-gray-400 px-3 py-2">紐付け先がありません</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 削除 */}
                  <button
                    className="w-full text-xs py-1 rounded text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => deleteImage(img.id)}
                  >
                    削除
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
