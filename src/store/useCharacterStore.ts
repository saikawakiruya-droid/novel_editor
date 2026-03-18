import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Character, DialogueTag, TextBlock } from '../types'
import { generateId } from '../lib/id'

export const CHARACTER_COLORS = [
  '#EF4444', '#F97316', '#EAB308', '#22C55E',
  '#06B6D4', '#6366F1', '#EC4899', '#8B5CF6',
]

// 「セリフ」（キャラ名）のパターンにマッチ
// 全角/半角括弧に対応
const DIALOGUE_PATTERN = /「([^」]*)」[（(]([^）)]+)[）)]/g

interface CharacterState {
  characters: Character[]
  dialogueTags: DialogueTag[]

  addCharacter: (projectId: string, name: string, color?: string) => string
  updateCharacter: (id: string, updates: Partial<Character>) => void
  archiveCharacter: (id: string) => void

  // ブロック群からセリフタグを自動解析・生成
  parseDialoguesFromBlocks: (projectId: string, blocks: TextBlock[]) => void

  // セレクタ
  getCharacters: (projectId: string) => Character[]
  getTagsForBlock: (blockId: string) => DialogueTag[]
  getTagsForCharacter: (characterId: string) => DialogueTag[]
}

export const useCharacterStore = create<CharacterState>()(
  persist(
    (set, get) => ({
      characters: [],
      dialogueTags: [],

      addCharacter: (projectId, name, color) => {
        const id = generateId()
        const existing = get().characters.filter(c => c.project_id === projectId)
        set(state => ({
          characters: [...state.characters, {
            id,
            project_id: projectId,
            name,
            description: null,
            color: color ?? CHARACTER_COLORS[existing.length % CHARACTER_COLORS.length],
            image_id: null,
            is_archived: false,
            created_at: new Date().toISOString(),
          }],
        }))
        return id
      },

      updateCharacter: (id, updates) => {
        set(state => ({
          characters: state.characters.map(c => c.id === id ? { ...c, ...updates } : c),
        }))
      },

      archiveCharacter: (id) => {
        set(state => ({
          characters: state.characters.map(c => c.id === id ? { ...c, is_archived: true } : c),
          dialogueTags: state.dialogueTags.filter(t => t.character_id !== id),
        }))
      },

      parseDialoguesFromBlocks: (projectId, blocks) => {
        const chars = get().characters.filter(
          c => c.project_id === projectId && !c.is_archived
        )
        if (chars.length === 0) return

        // 既存のタグを該当ブロック分だけ削除して再生成
        const blockIds = new Set(blocks.map(b => b.id))
        const newTags: DialogueTag[] = []

        for (const block of blocks) {
          const text = block.content
          let match: RegExpExecArray | null
          DIALOGUE_PATTERN.lastIndex = 0

          while ((match = DIALOGUE_PATTERN.exec(text)) !== null) {
            const dialogueText = match[0]
            const charName = match[2]

            const character = chars.find(c =>
              c.name === charName || charName.includes(c.name)
            )
            if (!character) continue

            newTags.push({
              id: generateId(),
              text_block_id: block.id,
              character_id: character.id,
              range_start: match.index,
              range_end: match.index + dialogueText.length,
              created_at: new Date().toISOString(),
            })
          }
        }

        set(state => ({
          dialogueTags: [
            ...state.dialogueTags.filter(t => !blockIds.has(t.text_block_id)),
            ...newTags,
          ],
        }))
      },

      getCharacters: (projectId) =>
        get().characters.filter(c => c.project_id === projectId && !c.is_archived),

      getTagsForBlock: (blockId) =>
        get().dialogueTags.filter(t => t.text_block_id === blockId),

      getTagsForCharacter: (characterId) =>
        get().dialogueTags.filter(t => t.character_id === characterId),
    }),
    { name: 'novel_editor_characters' }
  )
)
