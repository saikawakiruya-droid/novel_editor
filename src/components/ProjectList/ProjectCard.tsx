import { useState } from 'react'
import type { Project } from '../../types'
import { useProjectStore } from '../../store/useProjectStore'

type Props = {
  project: Project
  onClick: () => void
}

export function ProjectCard({ project, onClick }: Props) {
  const { archiveProject } = useProjectStore()
  const [showMenu, setShowMenu] = useState(false)

  const updatedAt = new Date(project.updated_at).toLocaleDateString('ja-JP', {
    month: 'short', day: 'numeric',
  })

  return (
    <div
      className="relative bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer group"
      onClick={onClick}
    >
      {/* メニューボタン */}
      <button
        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-700 transition-opacity px-1"
        onClick={e => { e.stopPropagation(); setShowMenu(v => !v) }}
      >
        ⋮
      </button>

      {showMenu && (
        <div
          className="absolute top-8 right-3 z-10 bg-white rounded-lg shadow-xl border border-gray-100 text-sm min-w-[8rem]"
          onClick={e => e.stopPropagation()}
        >
          <button
            className="block w-full text-left px-3 py-2 hover:bg-red-50 text-red-500 rounded-lg"
            onClick={() => { archiveProject(project.id); setShowMenu(false) }}
          >
            削除
          </button>
        </div>
      )}

      <h3 className="font-semibold text-gray-900 text-sm mb-2 pr-6 line-clamp-1">
        {project.title}
      </h3>

      {project.synopsis ? (
        <p className="text-xs text-gray-500 line-clamp-3 mb-3">{project.synopsis}</p>
      ) : (
        <p className="text-xs text-gray-300 mb-3">あらすじなし</p>
      )}

      <div className="flex items-center justify-between text-xs text-gray-400">
        {project.deadline && (
          <span>締め切り: {new Date(project.deadline).toLocaleDateString('ja-JP')}</span>
        )}
        <span className="ml-auto">更新: {updatedAt}</span>
      </div>
    </div>
  )
}
