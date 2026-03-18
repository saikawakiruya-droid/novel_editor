import { useState } from 'react'
import { useBlockStore } from '../../../store/useBlockStore'

type Props = {
  projectId: string
}

const SCENE_COLORS = ['#FCA5A5', '#FCD34D', '#6EE7B7', '#93C5FD', '#C4B5FD', '#F9A8D4']

export function ScenePanel({ projectId }: Props) {
  const { getScenes, addScene, updateScene, archiveScene, visibleSceneIds, toggleSceneVisibility, showAllScenes } = useBlockStore()
  const scenes = getScenes(projectId)
  const [editingId, setEditingId] = useState<string | null>(null)

  const allVisible = visibleSceneIds === null

  const isVisible = (sceneId: string) =>
    visibleSceneIds === null || visibleSceneIds.includes(sceneId)

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      <div className="px-3 py-3 border-b border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">シーン</span>
          <button
            className="text-xs text-gray-400 hover:text-gray-700"
            onClick={() => addScene(projectId)}
          >
            + 追加
          </button>
        </div>

        {/* 全シーン表示ボタン */}
        <button
          className={`w-full text-left text-xs px-2 py-1.5 rounded-md transition-colors ${
            allVisible ? 'bg-gray-100 font-medium text-gray-800' : 'text-gray-500 hover:bg-gray-50'
          }`}
          onClick={showAllScenes}
        >
          すべて表示
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
        {scenes.map(scene => (
          <div key={scene.id} className="group flex items-center gap-1.5 px-1.5 py-1 rounded-md hover:bg-gray-50">
            {/* 表示チェック */}
            <button
              className="shrink-0 w-4 h-4 rounded border border-gray-300 flex items-center justify-center"
              style={{
                backgroundColor: isVisible(scene.id) ? (scene.color ?? '#6B7280') : 'white',
                borderColor: scene.color ?? '#6B7280',
              }}
              onClick={() => toggleSceneVisibility(scene.id)}
            >
              {isVisible(scene.id) && (
                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>

            {/* シーン名 */}
            {editingId === scene.id ? (
              <input
                autoFocus
                className="flex-1 text-xs bg-transparent outline-none border-b border-gray-300"
                value={scene.title}
                onChange={e => updateScene(scene.id, { title: e.target.value })}
                onBlur={() => setEditingId(null)}
                onKeyDown={e => e.key === 'Enter' && setEditingId(null)}
              />
            ) : (
              <span
                className="flex-1 text-xs text-gray-700 cursor-pointer truncate"
                onDoubleClick={() => setEditingId(scene.id)}
              >
                {scene.title}
              </span>
            )}

            {/* カラーピッカー + 削除 */}
            <div className="hidden group-hover:flex items-center gap-0.5">
              <div className="relative">
                <div className="flex gap-0.5 p-1 bg-white rounded shadow border border-gray-100">
                  {SCENE_COLORS.map(c => (
                    <button
                      key={c}
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: c }}
                      onClick={() => updateScene(scene.id, { color: c })}
                    />
                  ))}
                </div>
              </div>
              <button
                className="text-gray-300 hover:text-red-400 text-xs ml-0.5"
                onClick={() => archiveScene(scene.id)}
              >
                ✕
              </button>
            </div>
          </div>
        ))}

        {scenes.length === 0 && (
          <p className="text-xs text-gray-400 px-2 py-2">「+ 追加」でシーンを作成</p>
        )}
      </div>
    </div>
  )
}
