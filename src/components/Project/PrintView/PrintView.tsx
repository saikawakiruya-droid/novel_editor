import { useState, useRef } from 'react'
import { useBlockStore } from '../../../store/useBlockStore'
import { useProjectStore } from '../../../store/useProjectStore'

type Props = { projectId: string }
type LayoutMode = 'vertical' | 'horizontal'
type FontSize = 'sm' | 'md' | 'lg'

const FONT_SIZE_CLASS: Record<FontSize, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
}

const FONT_SIZE_LABEL: Record<FontSize, string> = {
  sm: '小',
  md: '中',
  lg: '大',
}

export function PrintView({ projectId }: Props) {
  const { getBlocks } = useBlockStore()
  const { projects } = useProjectStore()

  const [layout, setLayout] = useState<LayoutMode>('vertical')
  const [fontSize, setFontSize] = useState<FontSize>('md')
  const [showTitle, setShowTitle] = useState(true)
  const [includeBlankLines, setIncludeBlankLines] = useState(true)

  const printRef = useRef<HTMLDivElement>(null)

  const project = projects.find(p => p.id === projectId)
  const blocks = getBlocks(projectId)

  // 全ブロックを結合してセクション分割
  const fullText = blocks
    .map(b => b.content)
    .filter(c => c.trim())
    .join(includeBlankLines ? '\n\n' : '\n')

  const totalChars = blocks.reduce((sum, b) => sum + b.content.length, 0)
  const estimatedPages = Math.ceil(totalChars / (layout === 'vertical' ? 400 : 800))

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* 設定パネル */}
      <div className="w-56 shrink-0 flex flex-col border-r border-gray-200 bg-white">
        <div className="px-4 py-3 border-b border-gray-100">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">出力設定</span>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {/* レイアウト */}
          <div>
            <p className="text-xs text-gray-500 mb-2 font-medium">レイアウト</p>
            <div className="flex flex-col gap-1">
              {(['vertical', 'horizontal'] as const).map(mode => (
                <button
                  key={mode}
                  className={`text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                    layout === mode
                      ? 'bg-gray-800 text-white font-medium'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  onClick={() => setLayout(mode)}
                >
                  {mode === 'vertical' ? '縦書き（日本語小説）' : '横書き（一般）'}
                </button>
              ))}
            </div>
          </div>

          {/* 文字サイズ */}
          <div>
            <p className="text-xs text-gray-500 mb-2 font-medium">文字サイズ</p>
            <div className="flex gap-1">
              {(['sm', 'md', 'lg'] as const).map(size => (
                <button
                  key={size}
                  className={`flex-1 py-1.5 text-xs rounded-lg transition-colors ${
                    fontSize === size
                      ? 'bg-gray-800 text-white font-medium'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  onClick={() => setFontSize(size)}
                >
                  {FONT_SIZE_LABEL[size]}
                </button>
              ))}
            </div>
          </div>

          {/* オプション */}
          <div>
            <p className="text-xs text-gray-500 mb-2 font-medium">オプション</p>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded"
                  checked={showTitle}
                  onChange={e => setShowTitle(e.target.checked)}
                />
                <span className="text-xs text-gray-700">タイトルを表示</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded"
                  checked={includeBlankLines}
                  onChange={e => setIncludeBlankLines(e.target.checked)}
                />
                <span className="text-xs text-gray-700">ブロック間に空行を入れる</span>
              </label>
            </div>
          </div>

          {/* 統計 */}
          <div className="bg-gray-50 rounded-lg p-3 space-y-1">
            <p className="text-xs text-gray-500 font-medium">統計</p>
            <p className="text-xs text-gray-600">総文字数: {totalChars.toLocaleString()} 字</p>
            <p className="text-xs text-gray-600">ブロック数: {blocks.length}</p>
            <p className="text-xs text-gray-600">推定ページ数: 約 {estimatedPages} ページ</p>
          </div>

          {/* 印刷ボタン */}
          <button
            className="w-full py-2.5 bg-gray-800 hover:bg-gray-700 text-white text-xs rounded-xl font-medium transition-colors"
            onClick={handlePrint}
          >
            🖨 印刷 / PDF保存
          </button>
          <p className="text-xs text-gray-400 text-center">
            ブラウザの印刷ダイアログで「PDFに保存」を選択するとPDF出力できます
          </p>
        </div>
      </div>

      {/* プレビュー */}
      <div className="flex-1 overflow-auto bg-gray-200 p-6">
        <div
          ref={printRef}
          id="print-area"
          className={`bg-white shadow-lg mx-auto ${
            layout === 'vertical'
              ? 'w-[148mm] min-h-[210mm] px-12 py-16'
              : 'w-[210mm] min-h-[148mm] px-16 py-12'
          }`}
          style={{
            writingMode: layout === 'vertical' ? 'vertical-rl' : 'horizontal-tb',
          }}
        >
          {/* タイトル */}
          {showTitle && project && (
            <div
              className={`mb-12 ${layout === 'vertical' ? 'text-right' : 'text-center'}`}
              style={{ writingMode: layout === 'vertical' ? 'vertical-rl' : 'horizontal-tb' }}
            >
              <h1 className="text-xl font-bold text-gray-900 mb-2">{project.title}</h1>
              {project.author && (
                <p className="text-sm text-gray-500">{project.author}</p>
              )}
            </div>
          )}

          {/* 本文 */}
          <div
            className={`${FONT_SIZE_CLASS[fontSize]} text-gray-900 leading-loose whitespace-pre-wrap`}
            style={{
              fontFamily: layout === 'vertical'
                ? '"Noto Serif JP", "游明朝", "YuMincho", serif'
                : '"Noto Sans JP", "游ゴシック", "YuGothic", sans-serif',
            }}
          >
            {fullText || (
              <span className="text-gray-300">本文ブロックがありません</span>
            )}
          </div>
        </div>

        {/* 印刷用スタイル注記 */}
        <p className="text-center text-xs text-gray-400 mt-4">
          印刷時はこの枠内のみが出力されます
        </p>
      </div>

      {/* 印刷用スタイル */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #print-area, #print-area * { visibility: visible; }
          #print-area {
            position: fixed;
            top: 0; left: 0;
            width: 100%; height: auto;
            box-shadow: none;
            margin: 0;
            padding: 20mm;
          }
        }
      `}</style>
    </div>
  )
}
