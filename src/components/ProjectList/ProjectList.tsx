import { useProjectStore } from '../../store/useProjectStore'
import { ProjectCard } from './ProjectCard'

type Props = {
  onSelect: (projectId: string) => void
}

export function ProjectList({ onSelect }: Props) {
  const { projects, addProject } = useProjectStore()
  const active = projects.filter(p => !p.is_archived)

  const handleNew = () => {
    const id = addProject({ title: '新しいプロジェクト' })
    onSelect(id)
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-gray-800">プロジェクト</h2>
        <button
          className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium rounded-lg transition-colors"
          onClick={handleNew}
        >
          + 新規作成
        </button>
      </div>

      {active.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <p className="text-base font-medium">プロジェクトがありません</p>
          <p className="text-sm mt-1">「+ 新規作成」またはダッシュボードの付箋から作成できます</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {active
            .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
            .map(p => (
              <ProjectCard key={p.id} project={p} onClick={() => onSelect(p.id)} />
            ))}

          {/* 新規作成カード */}
          <button
            className="bg-gray-50 hover:bg-gray-100 rounded-xl border-2 border-dashed border-gray-200 p-4 text-gray-400 hover:text-gray-600 transition-colors text-sm font-medium min-h-[8rem] flex items-center justify-center"
            onClick={handleNew}
          >
            + 新規プロジェクト
          </button>
        </div>
      )}
    </div>
  )
}
