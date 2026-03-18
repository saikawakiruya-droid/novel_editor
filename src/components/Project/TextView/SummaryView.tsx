import { useBlockStore } from '../../../store/useBlockStore'

type Props = {
  projectId: string
}

export function SummaryView({ projectId }: Props) {
  const { getVisibleBlocks, getScenes } = useBlockStore()
  const blocks = getVisibleBlocks(projectId)
  const scenes = getScenes(projectId)

  const totalChars = blocks.reduce((sum, b) => sum + b.content.length, 0)

  if (blocks.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        表示できるブロックがありません
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-2xl mx-auto px-8 py-10">
        <div className="text-right text-xs text-gray-400 mb-6">
          {blocks.length} ブロック / {totalChars.toLocaleString()} 字
        </div>

        <div className="text-sm leading-[2] text-gray-800 whitespace-pre-wrap">
          {blocks.map((block, i) => {
            const scene = scenes.find(s => s.id === block.scene_id)
            return (
              <div key={block.id}>
                {/* シーン境界の区切り（シーンが変わるとき） */}
                {i > 0 && block.scene_id !== blocks[i - 1].scene_id && (
                  <div className="flex items-center gap-3 my-6">
                    <div className="flex-1 border-t border-gray-200" />
                    {scene && (
                      <span className="text-xs text-gray-400 flex items-center gap-1.5">
                        {scene.color && (
                          <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: scene.color }} />
                        )}
                        {scene.title}
                      </span>
                    )}
                    <div className="flex-1 border-t border-gray-200" />
                  </div>
                )}
                <p>{block.content}</p>
                {/* ブロック間の余白 */}
                {i < blocks.length - 1 && <div className="my-2" />}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
