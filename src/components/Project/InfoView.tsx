import { useState } from 'react'
import type { Project, SharedResourceType } from '../../types'
import { useProjectStore } from '../../store/useProjectStore'

const RESOURCE_TABS: { type: SharedResourceType; label: string }[] = [
  { type: 'worldbuilding', label: '世界観' },
  { type: 'characters', label: '登場人物' },
  { type: 'storyline', label: 'ストーリーライン' },
]

type Props = {
  project: Project
}

export function InfoView({ project }: Props) {
  const { updateProject, upsertResource, getResource } = useProjectStore()
  const [resourceTab, setResourceTab] = useState<SharedResourceType>('worldbuilding')

  const resource = getResource(project.id, resourceTab)

  const handleField = (field: keyof Project, value: string) => {
    updateProject(project.id, { [field]: value || null })
  }

  return (
    <div className="flex flex-col md:flex-row h-full gap-0 overflow-hidden">
      {/* 左: プロジェクト情報 */}
      <div className="md:w-80 shrink-0 border-r border-gray-200 p-5 overflow-y-auto bg-white">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
          プロジェクト情報
        </h3>

        <div className="space-y-4">
          <label className="block">
            <span className="text-xs text-gray-500 mb-1 block">タイトル</span>
            <input
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400"
              value={project.title}
              onChange={e => updateProject(project.id, { title: e.target.value })}
              placeholder="タイトル"
            />
          </label>

          <label className="block">
            <span className="text-xs text-gray-500 mb-1 block">あらすじ</span>
            <textarea
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400 resize-none"
              rows={4}
              value={project.synopsis ?? ''}
              onChange={e => handleField('synopsis', e.target.value)}
              placeholder="あらすじを入力..."
            />
          </label>

          <label className="block">
            <span className="text-xs text-gray-500 mb-1 block">テーマ</span>
            <input
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400"
              value={project.theme ?? ''}
              onChange={e => handleField('theme', e.target.value)}
              placeholder="テーマ"
            />
          </label>

          <label className="block">
            <span className="text-xs text-gray-500 mb-1 block">作者</span>
            <input
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400"
              value={project.author ?? ''}
              onChange={e => handleField('author', e.target.value)}
              placeholder="作者名"
            />
          </label>

          <label className="block">
            <span className="text-xs text-gray-500 mb-1 block">締め切り</span>
            <input
              type="date"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400"
              value={project.deadline ?? ''}
              onChange={e => handleField('deadline', e.target.value)}
            />
          </label>
        </div>
      </div>

      {/* 右: 共有リソース */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
        <div className="flex border-b border-gray-200 bg-white px-4">
          {RESOURCE_TABS.map(tab => (
            <button
              key={tab.type}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                resourceTab === tab.type
                  ? 'border-gray-800 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setResourceTab(tab.type)}
            >
              {tab.label}
            </button>
          ))}
          <span className="ml-auto flex items-center text-xs text-gray-400 pr-1">
            全プロジェクトに影響する共有リソース
          </span>
        </div>

        <div className="flex-1 p-4 overflow-hidden">
          <textarea
            className="w-full h-full border border-gray-200 rounded-xl p-4 text-sm outline-none focus:border-gray-400 resize-none bg-white"
            placeholder={
              resourceTab === 'worldbuilding'
                ? '世界観・設定・ルールなどを記述...'
                : resourceTab === 'characters'
                ? '登場人物の一覧・関係性などを記述...'
                : 'ストーリーラインの全体像を記述...'
            }
            value={resource?.content ?? ''}
            onChange={e => upsertResource(project.id, resourceTab, e.target.value)}
          />
        </div>
      </div>
    </div>
  )
}
