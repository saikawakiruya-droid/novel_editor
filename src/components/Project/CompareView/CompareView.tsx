import { useState } from 'react'
import { useBlockStore } from '../../../store/useBlockStore'
import { usePlotStore } from '../../../store/usePlotStore'
import { useCharacterStore } from '../../../store/useCharacterStore'
import { useCompareAxisStore } from '../../../store/useCompareAxisStore'
import type { ColumnConfig, CustomAxis } from '../../../store/useCompareAxisStore'
import type { TextBlock } from '../../../types'

type Props = { projectId: string }

const parseTimeKey = (t: string | null) => t ?? '\uffff'

// ColumnConfig をもとにブロック一覧を返す
function resolveBlocks(
  projectId: string,
  config: ColumnConfig
): TextBlock[] {
  const all = useBlockStore.getState().getBlocks(projectId)

  // カスタム軸の場合は baseConfig に解決してから再帰
  if (config.type === 'custom') {
    const axis = useCompareAxisStore.getState().getAxis(config.axisId)
    if (!axis) return all
    return resolveBlocks(projectId, axis.baseConfig)
  }

  switch (config.type) {
    case 'story':
      return [...all]

    case 'chrono':
      return [...all].sort((a, b) =>
        parseTimeKey(a.chronological_time).localeCompare(parseTimeKey(b.chronological_time), 'ja')
      )

    case 'scene':
      return all.filter(b => b.scene_id === config.sceneId)

    case 'plot': {
      const linked = usePlotStore.getState().getLinkedTextBlockIds(config.plotBlockId)
      const set = new Set(linked)
      return all.filter(b => set.has(b.id))
    }

    case 'character': {
      const tags = useCharacterStore.getState().getTagsForCharacter(config.characterId)
      const ids = new Set(tags.map(t => t.text_block_id))
      return all.filter(b => ids.has(b.id))
    }
  }
}

function configLabel(config: ColumnConfig, axes: CustomAxis[]): string {
  switch (config.type) {
    case 'story':     return 'ストーリー順'
    case 'chrono':    return '時系列順'
    case 'scene': {
      const s = useBlockStore.getState().scenes.find(s => s.id === config.sceneId)
      return s ? `シーン: ${s.title}` : 'シーン'
    }
    case 'plot': {
      const p = usePlotStore.getState().plotBlocks.find(p => p.id === config.plotBlockId)
      return p ? `プロット: ${p.title || '（無題）'}` : 'プロット'
    }
    case 'character': {
      const c = useCharacterStore.getState().characters.find(c => c.id === config.characterId)
      return c ? `キャラ: ${c.name}` : 'キャラクター'
    }
    case 'custom': {
      const a = axes.find(a => a.id === config.axisId)
      return a ? a.name : 'カスタム軸'
    }
  }
}

// ---- 軸保存ダイアログ ----
type SaveAxisDialogProps = {
  projectId: string
  config: Exclude<ColumnConfig, { type: 'custom' }>
  onClose: () => void
  onSaved: (axisId: string) => void
}

function SaveAxisDialog({ projectId, config, onClose, onSaved }: SaveAxisDialogProps) {
  const { addAxis, getAxes } = useCompareAxisStore()
  const axes = getAxes(projectId)
  const [name, setName] = useState('')

  const defaultName = configLabel(config, axes)

  const handleSave = () => {
    const n = name.trim() || defaultName
    const id = addAxis(projectId, n, config)
    onSaved(id)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-80">
        <h3 className="text-sm font-semibold text-gray-800 mb-4">比較軸を保存</h3>
        <p className="text-xs text-gray-500 mb-3">
          現在の設定「{defaultName}」に名前をつけて保存します
        </p>
        <input
          autoFocus
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-400 mb-4"
          placeholder={defaultName}
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSave() }}
        />
        <div className="flex gap-2 justify-end">
          <button
            className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
            onClick={onClose}
          >
            キャンセル
          </button>
          <button
            className="px-4 py-1.5 text-sm bg-gray-800 hover:bg-gray-700 text-white rounded-lg"
            onClick={handleSave}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  )
}

// ---- 軸管理パネル ----
type AxisManagerProps = {
  projectId: string
  onClose: () => void
}

function AxisManager({ projectId, onClose }: AxisManagerProps) {
  const { getAxes, updateAxis, deleteAxis } = useCompareAxisStore()
  const axes = getAxes(projectId)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const startEdit = (axis: CustomAxis) => {
    setEditingId(axis.id)
    setEditName(axis.name)
  }

  const commitEdit = () => {
    if (editingId && editName.trim()) {
      updateAxis(editingId, { name: editName.trim() })
    }
    setEditingId(null)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-96 max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-800">保存済み比較軸</h3>
          <button className="text-gray-400 hover:text-gray-600 text-lg" onClick={onClose}>×</button>
        </div>

        {axes.length === 0 ? (
          <p className="text-sm text-gray-400 py-8 text-center">
            保存済みの比較軸はありません<br />
            <span className="text-xs">列の「軸を保存」ボタンから作成できます</span>
          </p>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2">
            {axes.map(axis => (
              <div key={axis.id} className="flex items-center gap-2 p-3 rounded-xl border border-gray-200 group">
                {editingId === axis.id ? (
                  <input
                    autoFocus
                    className="flex-1 text-sm border border-gray-300 rounded px-2 py-1 outline-none"
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    onBlur={commitEdit}
                    onKeyDown={e => { if (e.key === 'Enter') commitEdit() }}
                  />
                ) : (
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800">{axis.name}</p>
                    <p className="text-xs text-gray-400">{configLabel(axis.baseConfig, axes)}</p>
                  </div>
                )}
                <button
                  className="text-xs text-gray-400 hover:text-gray-700 opacity-0 group-hover:opacity-100"
                  onClick={() => startEdit(axis)}
                >
                  編集
                </button>
                <button
                  className="text-xs text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100"
                  onClick={() => deleteAxis(axis.id)}
                >
                  削除
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          className="mt-4 w-full py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg border border-gray-200"
          onClick={onClose}
        >
          閉じる
        </button>
      </div>
    </div>
  )
}

// ---- 列セレクター ----
type ColumnSelectorProps = {
  projectId: string
  config: ColumnConfig
  onChange: (c: ColumnConfig) => void
}

function ColumnSelector({ projectId, config, onChange }: ColumnSelectorProps) {
  const scenes     = useBlockStore.getState().getScenes(projectId)
  const plotBlocks = usePlotStore.getState().getPlotBlocks(projectId)
  const characters = useCharacterStore.getState().getCharacters(projectId)
  const { getAxes } = useCompareAxisStore()
  const customAxes = getAxes(projectId)

  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const canSave = config.type !== 'custom'

  const handleTypeChange = (type: string) => {
    if (type === 'story' || type === 'chrono') {
      onChange({ type } as ColumnConfig)
    } else if (type === 'scene' && scenes.length > 0) {
      onChange({ type: 'scene', sceneId: scenes[0].id })
    } else if (type === 'plot' && plotBlocks.length > 0) {
      onChange({ type: 'plot', plotBlockId: plotBlocks[0].id })
    } else if (type === 'character' && characters.length > 0) {
      onChange({ type: 'character', characterId: characters[0].id })
    } else if (type.startsWith('custom:')) {
      onChange({ type: 'custom', axisId: type.replace('custom:', '') })
    }
  }

  const currentSelectValue = config.type === 'custom' ? `custom:${config.axisId}` : config.type

  return (
    <>
      <div className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 border-b border-gray-200 flex-wrap shrink-0">
        <select
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white outline-none focus:border-gray-400 flex-1 min-w-0"
          value={currentSelectValue}
          onChange={e => handleTypeChange(e.target.value)}
        >
          <optgroup label="基本">
            <option value="story">ストーリー順</option>
            <option value="chrono">時系列順</option>
            {scenes.length > 0     && <option value="scene">シーン別</option>}
            {plotBlocks.length > 0 && <option value="plot">プロット別</option>}
            {characters.length > 0 && <option value="character">キャラクター別</option>}
          </optgroup>
          {customAxes.length > 0 && (
            <optgroup label="カスタム軸">
              {customAxes.map(a => (
                <option key={a.id} value={`custom:${a.id}`}>{a.name}</option>
              ))}
            </optgroup>
          )}
        </select>

        {/* サブ選択 */}
        {config.type === 'scene' && scenes.length > 0 && (
          <select
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white outline-none focus:border-gray-400"
            value={config.sceneId}
            onChange={e => onChange({ type: 'scene', sceneId: e.target.value })}
          >
            {scenes.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
        )}
        {config.type === 'plot' && plotBlocks.length > 0 && (
          <select
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white outline-none focus:border-gray-400"
            value={config.plotBlockId}
            onChange={e => onChange({ type: 'plot', plotBlockId: e.target.value })}
          >
            {plotBlocks.map(p => (
              <option key={p.id} value={p.id}>{p.title || p.content.slice(0, 20) || '（無題）'}</option>
            ))}
          </select>
        )}
        {config.type === 'character' && characters.length > 0 && (
          <select
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white outline-none focus:border-gray-400"
            value={config.characterId}
            onChange={e => onChange({ type: 'character', characterId: e.target.value })}
          >
            {characters.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}

        {/* 軸を保存ボタン */}
        {canSave && (
          <button
            className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 rounded hover:bg-blue-50 whitespace-nowrap shrink-0"
            onClick={() => setShowSaveDialog(true)}
            title="現在の設定を比較軸として保存"
          >
            軸を保存
          </button>
        )}
      </div>

      {showSaveDialog && config.type !== 'custom' && (
        <SaveAxisDialog
          projectId={projectId}
          config={config}
          onClose={() => setShowSaveDialog(false)}
          onSaved={(axisId) => onChange({ type: 'custom', axisId })}
        />
      )}
    </>
  )
}

// ---- メインコンポーネント ----
export function CompareView({ projectId }: Props) {
  const { getScenes } = useBlockStore()
  const { getCharacters } = useCharacterStore()
  const { getAxes } = useCompareAxisStore()

  const [leftConfig,  setLeftConfig]  = useState<ColumnConfig>({ type: 'story' })
  const [rightConfig, setRightConfig] = useState<ColumnConfig>({ type: 'chrono' })
  const [showAxisManager, setShowAxisManager] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const leftBlocks  = resolveBlocks(projectId, leftConfig)
  const rightBlocks = resolveBlocks(projectId, rightConfig)
  const scenes      = getScenes(projectId)
  const characters  = getCharacters(projectId)
  const customAxes  = getAxes(projectId)

  const getScene = (sceneId: string | null) => scenes.find(s => s.id === sceneId)

  const BlockCard = ({ block, otherBlocks }: { block: TextBlock; otherBlocks: TextBlock[] }) => {
    const scene     = getScene(block.scene_id)
    const isHovered = hoveredId === block.id
    const otherIdx  = otherBlocks.findIndex(b => b.id === block.id)

    const relatedChars = characters.filter(c =>
      useCharacterStore.getState().getTagsForCharacter(c.id).some(t => t.text_block_id === block.id)
    )

    return (
      <div
        className={`rounded-xl border p-3 transition-all cursor-default ${
          isHovered
            ? 'border-amber-300 bg-amber-50 shadow-md'
            : 'border-gray-200 bg-white hover:border-gray-300'
        }`}
        onMouseEnter={() => setHoveredId(block.id)}
        onMouseLeave={() => setHoveredId(null)}
      >
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          {scene?.color && <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: scene.color }} />}
          {scene && <span className="text-xs text-gray-500">{scene.title}</span>}
          {block.chronological_time && (
            <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded">{block.chronological_time}</span>
          )}
          {relatedChars.map(c => (
            <span key={c.id} className="text-xs px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: c.color }}>
              {c.name}
            </span>
          ))}
          <span className={`ml-auto text-xs rounded px-1.5 py-0.5 shrink-0 ${
            isHovered ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-400'
          }`}>
            {otherIdx >= 0 ? `対応 #${otherIdx + 1}` : '対応なし'}
          </span>
        </div>

        <p className="text-sm text-gray-700 leading-relaxed line-clamp-4 whitespace-pre-wrap">
          {block.content || <span className="text-gray-300">（空のブロック）</span>}
        </p>
        <div className="text-right text-xs text-gray-300 mt-1">{block.content.length.toLocaleString()} 字</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* 上部バー */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-white border-b border-gray-200 shrink-0">
        <span className="text-xs text-gray-400">ホバーで対応ブロックをハイライト表示</span>
        <button
          className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100"
          onClick={() => setShowAxisManager(true)}
        >
          保存済み軸を管理 {customAxes.length > 0 && `(${customAxes.length})`}
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* 左列 */}
        <div className="flex-1 flex flex-col overflow-hidden border-r border-gray-200 min-w-0">
          <ColumnSelector projectId={projectId} config={leftConfig} onChange={setLeftConfig} />
          <div className="px-3 py-1 bg-white border-b border-gray-100 shrink-0">
            <span className="text-xs font-semibold text-gray-600">{configLabel(leftConfig, customAxes)}</span>
            <span className="ml-2 text-xs text-gray-400">{leftBlocks.length} ブロック</span>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
            {leftBlocks.map(b => <BlockCard key={b.id} block={b} otherBlocks={rightBlocks} />)}
            {leftBlocks.length === 0 && <p className="text-center text-sm text-gray-400 py-12">ブロックがありません</p>}
          </div>
        </div>

        {/* 右列 */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <ColumnSelector projectId={projectId} config={rightConfig} onChange={setRightConfig} />
          <div className="px-3 py-1 bg-white border-b border-gray-100 shrink-0">
            <span className="text-xs font-semibold text-gray-600">{configLabel(rightConfig, customAxes)}</span>
            <span className="ml-2 text-xs text-gray-400">{rightBlocks.length} ブロック</span>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
            {rightBlocks.map(b => <BlockCard key={b.id} block={b} otherBlocks={leftBlocks} />)}
            {rightBlocks.length === 0 && <p className="text-center text-sm text-gray-400 py-12">ブロックがありません</p>}
          </div>
        </div>
      </div>

      {showAxisManager && (
        <AxisManager projectId={projectId} onClose={() => setShowAxisManager(false)} />
      )}
    </div>
  )
}
