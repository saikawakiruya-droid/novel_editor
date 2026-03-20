import { useState } from 'react'
import { useTaskStore } from '../../../store/useTaskStore'
import { usePlotStore } from '../../../store/usePlotStore'
import { useBlockStore } from '../../../store/useBlockStore'
import type { TaskStatus, ProjectTask } from '../../../types'

type Props = { projectId: string }
type FilterMode = 'all' | TaskStatus

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: '未着手',
  doing: '進行中',
  done: '完了',
}

const STATUS_COLOR: Record<TaskStatus, string> = {
  todo: 'bg-gray-100 text-gray-600',
  doing: 'bg-blue-100 text-blue-700',
  done: 'bg-green-100 text-green-700',
}

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  todo: 'doing',
  doing: 'done',
  done: 'todo',
}

function isOverdue(task: ProjectTask): boolean {
  if (!task.deadline || task.status === 'done') return false
  return new Date(task.deadline) < new Date()
}

function isNearDeadline(task: ProjectTask): boolean {
  if (!task.deadline || task.status === 'done') return false
  const diff = new Date(task.deadline).getTime() - Date.now()
  return diff >= 0 && diff < 3 * 24 * 60 * 60 * 1000 // 3日以内
}

type Props2 = {
  task: ProjectTask
  plotTitle?: string
  sceneTitle?: string
  onUpdate: (id: string, updates: Partial<ProjectTask>) => void
  onDelete: (id: string) => void
  onCycleStatus: (id: string) => void
}

function TaskRow({ task, plotTitle, sceneTitle, onUpdate, onDelete, onCycleStatus }: Props2) {
  const [editing, setEditing] = useState(false)
  const [titleVal, setTitleVal] = useState(task.title)
  const [expanded, setExpanded] = useState(false)

  const overdue = isOverdue(task)
  const nearDeadline = isNearDeadline(task)

  const handleTitleBlur = () => {
    setEditing(false)
    if (titleVal.trim() && titleVal !== task.title) {
      onUpdate(task.id, { title: titleVal.trim() })
    } else {
      setTitleVal(task.title)
    }
  }

  return (
    <div className={`bg-white rounded-xl border transition-all ${
      overdue ? 'border-red-200' : nearDeadline ? 'border-yellow-200' : 'border-gray-200'
    }`}>
      <div className="flex items-center gap-2 px-3 py-2.5">
        {/* ステータスバッジ（クリックで次へ） */}
        <button
          className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium transition-colors ${STATUS_COLOR[task.status]}`}
          onClick={() => onCycleStatus(task.id)}
          title="クリックでステータス変更"
        >
          {STATUS_LABEL[task.status]}
        </button>

        {/* タイトル */}
        {editing ? (
          <input
            autoFocus
            className="flex-1 text-sm outline-none border-b border-gray-300 bg-transparent"
            value={titleVal}
            onChange={e => setTitleVal(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={e => e.key === 'Enter' && handleTitleBlur()}
          />
        ) : (
          <span
            className={`flex-1 text-sm cursor-text ${
              task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-800'
            }`}
            onDoubleClick={() => setEditing(true)}
          >
            {task.title}
          </span>
        )}

        {/* 締め切り */}
        {task.deadline && (
          <span className={`text-xs shrink-0 ${
            overdue ? 'text-red-500 font-medium' : nearDeadline ? 'text-yellow-600' : 'text-gray-400'
          }`}>
            {overdue ? '期限切れ: ' : ''}{task.deadline}
          </span>
        )}

        {/* 展開ボタン */}
        <button
          className="text-gray-300 hover:text-gray-500 text-xs shrink-0"
          onClick={() => setExpanded(v => !v)}
        >
          {expanded ? '▲' : '▼'}
        </button>

        {/* 削除ボタン */}
        <button
          className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-xs shrink-0 transition-opacity"
          onClick={() => onDelete(task.id)}
        >
          ✕
        </button>
      </div>

      {/* 展開: 締め切り・ノート・リンク */}
      {expanded && (
        <div className="px-3 pb-3 pt-1 border-t border-gray-100 space-y-2">
          {/* 締め切り入力 */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 w-14 shrink-0">締め切り</span>
            <input
              type="date"
              className="text-xs border border-gray-200 rounded-lg px-2 py-1 outline-none focus:border-gray-400"
              value={task.deadline ?? ''}
              onChange={e => onUpdate(task.id, { deadline: e.target.value || null })}
            />
            {task.deadline && (
              <button
                className="text-xs text-gray-300 hover:text-gray-500"
                onClick={() => onUpdate(task.id, { deadline: null })}
              >
                クリア
              </button>
            )}
          </div>

          {/* ノート */}
          <div className="flex items-start gap-2">
            <span className="text-xs text-gray-400 w-14 shrink-0 mt-1">メモ</span>
            <textarea
              className="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1 outline-none focus:border-gray-400 resize-none"
              rows={2}
              placeholder="メモ（任意）"
              value={task.note ?? ''}
              onChange={e => onUpdate(task.id, { note: e.target.value || null })}
            />
          </div>

          {/* リンク情報 */}
          {(plotTitle || sceneTitle) && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 w-14 shrink-0">紐付け</span>
              <div className="flex gap-1 flex-wrap">
                {plotTitle && (
                  <span className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full">
                    プロット: {plotTitle}
                  </span>
                )}
                {sceneTitle && (
                  <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                    シーン: {sceneTitle}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function TaskView({ projectId }: Props) {
  const { getTasks, addTask, updateTask, deleteTask, setStatus } = useTaskStore()
  const { getPlotBlocks } = usePlotStore()
  const { getScenes } = useBlockStore()

  const [filter, setFilter] = useState<FilterMode>('all')

  const allTasks = getTasks(projectId)
  const plotBlocks = getPlotBlocks(projectId)
  const scenes = getScenes(projectId)

  const filtered = filter === 'all'
    ? allTasks
    : allTasks.filter(t => t.status === filter)

  // 締め切り順 → order_index 順
  const sorted = [...filtered].sort((a, b) => {
    if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline)
    if (a.deadline) return -1
    if (b.deadline) return 1
    return a.order_index - b.order_index
  })

  const counts = {
    all: allTasks.length,
    todo: allTasks.filter(t => t.status === 'todo').length,
    doing: allTasks.filter(t => t.status === 'doing').length,
    done: allTasks.filter(t => t.status === 'done').length,
  }

  const overdueCount = allTasks.filter(isOverdue).length

  return (
    <div className="flex flex-col h-full overflow-hidden bg-gray-50">
      {/* ヘッダー */}
      <div className="px-4 py-3 bg-white border-b border-gray-200 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">タスク</span>
            {overdueCount > 0 && (
              <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                期限切れ {overdueCount} 件
              </span>
            )}
          </div>
          <button
            className="text-xs text-gray-400 hover:text-gray-700"
            onClick={() => addTask(projectId)}
          >
            + 追加
          </button>
        </div>

        {/* フィルタータブ */}
        <div className="flex gap-1">
          {(['all', 'todo', 'doing', 'done'] as const).map(mode => (
            <button
              key={mode}
              className={`px-2.5 py-1 text-xs rounded-lg transition-colors ${
                filter === mode
                  ? 'bg-gray-800 text-white font-medium'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
              onClick={() => setFilter(mode)}
            >
              {mode === 'all' ? 'すべて' : STATUS_LABEL[mode]}
              <span className={`ml-1 ${filter === mode ? 'text-gray-300' : 'text-gray-400'}`}>
                {counts[mode]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* タスク一覧 */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <p className="text-sm font-medium">タスクがありません</p>
            <button
              className="mt-2 text-xs text-blue-500 hover:text-blue-700"
              onClick={() => addTask(projectId)}
            >
              + タスクを追加
            </button>
          </div>
        ) : (
          sorted.map(task => (
            <div key={task.id} className="group">
              <TaskRow
                task={task}
                plotTitle={plotBlocks.find(p => p.id === task.plot_block_id)?.title ?? undefined}
                sceneTitle={scenes.find(s => s.id === task.scene_id)?.title ?? undefined}
                onUpdate={updateTask}
                onDelete={deleteTask}
                onCycleStatus={id => setStatus(id, NEXT_STATUS[allTasks.find(t => t.id === id)!.status])}
              />
            </div>
          ))
        )}
      </div>
    </div>
  )
}
