import { useState } from 'react'
import type { ViewMode } from '../../types'
import { useProjectStore } from '../../store/useProjectStore'
import { InfoView } from './InfoView'
import { TextView } from './TextView/TextView'
import { PlotView } from './PlotView/PlotView'
import { CompareView } from './CompareView/CompareView'
import { DraftView } from './DraftView/DraftView'

const TABS: { mode: ViewMode; label: string }[] = [
  { mode: 'text', label: '本文' },
  { mode: 'plot', label: 'プロット' },
  { mode: 'compare', label: '比較' },
  { mode: 'draft', label: '草稿' },
  { mode: 'info', label: '情報' },
  { mode: 'character', label: 'キャラ' },
]

type Props = {
  projectId: string
  onBack: () => void
}

export function ProjectWorkspace({ projectId, onBack }: Props) {
  const { projects } = useProjectStore()
  const [view, setView] = useState<ViewMode>('text')
  const [draftTargetBlockId, setDraftTargetBlockId] = useState<string | null>(null)

  const project = projects.find(p => p.id === projectId)
  if (!project) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        プロジェクトが見つかりません
      </div>
    )
  }

  // 本文ビューの 📝 から草稿タブへジャンプ
  const handleOpenDraft = (blockId: string) => {
    setDraftTargetBlockId(blockId)
    setView('draft')
  }

  return (
    <div className="flex flex-col h-full">
      {/* ヘッダー */}
      <div className="flex items-center gap-3 px-4 py-2 bg-white border-b border-gray-200 shrink-0">
        <button
          className="text-gray-400 hover:text-gray-700 text-sm transition-colors"
          onClick={onBack}
        >
          ← 一覧
        </button>
        <span className="text-gray-300">|</span>
        <span className="text-sm font-semibold text-gray-800 truncate">{project.title}</span>
      </div>

      {/* タブバー */}
      <div className="flex border-b border-gray-200 bg-white px-2 shrink-0">
        {TABS.map(tab => (
          <button
            key={tab.mode}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              view === tab.mode
                ? 'border-gray-800 text-gray-900'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setView(tab.mode)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* コンテンツ */}
      <div className="flex-1 overflow-hidden">
        {view === 'info' && <InfoView project={project} />}
        {view === 'text' && <TextView projectId={projectId} onOpenDraft={handleOpenDraft} />}
        {view === 'plot' && <PlotView projectId={projectId} />}
        {view === 'compare' && <CompareView projectId={projectId} />}
        {view === 'draft' && (
          <DraftView projectId={projectId} initialBlockId={draftTargetBlockId} />
        )}
        {view === 'character' && (
          <Stub label="キャラクタービュー" phase="Phase 7" />
        )}
      </div>
    </div>
  )
}

function Stub({ label, phase }: { label: string; phase: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-gray-400">
      <p className="text-base font-medium">{label}</p>
      <p className="text-sm mt-1">{phase} で実装予定</p>
    </div>
  )
}
