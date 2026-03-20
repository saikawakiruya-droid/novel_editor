import { useState } from 'react'
import type { ViewMode } from '../../types'
import { useProjectStore } from '../../store/useProjectStore'
import { InfoView } from './InfoView'
import { TextView } from './TextView/TextView'
import { PlotView } from './PlotView/PlotView'
import { CompareView } from './CompareView/CompareView'
import { DraftView } from './DraftView/DraftView'
import { CharacterView } from './CharacterView/CharacterView'
import { ImageView } from './ImageView/ImageView'
import { TaskView } from './TaskView/TaskView'
import { GlossaryView } from './GlossaryView/GlossaryView'
import { CollabView } from './CollabView/CollabView'
import { PrintView } from './PrintView/PrintView'

const TABS: { mode: ViewMode; label: string }[] = [
  { mode: 'text', label: '本文' },
  { mode: 'plot', label: 'プロット' },
  { mode: 'compare', label: '比較' },
  { mode: 'draft', label: '草稿' },
  { mode: 'info', label: '情報' },
  { mode: 'character', label: 'キャラ' },
  { mode: 'image', label: '画像' },
  { mode: 'task', label: 'タスク' },
  { mode: 'glossary', label: '用語集' },
  { mode: 'collab', label: 'コラボ' },
  { mode: 'print', label: '製本' },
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

      {/* タブバー（スマホ: 横スクロール） */}
      <div className="flex border-b border-gray-200 bg-white px-2 shrink-0 overflow-x-auto scrollbar-hide">
        {TABS.map(tab => (
          <button
            key={tab.mode}
            className={`px-3 sm:px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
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
        {view === 'character' && <CharacterView projectId={projectId} />}
        {view === 'image' && <ImageView projectId={projectId} />}
        {view === 'task' && <TaskView projectId={projectId} />}
        {view === 'glossary' && <GlossaryView projectId={projectId} />}
        {view === 'collab' && <CollabView projectId={projectId} />}
        {view === 'print' && <PrintView projectId={projectId} />}
      </div>
    </div>
  )
}

