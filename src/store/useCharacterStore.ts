import { create } from 'zustand'
import type { Character, DialogueTag, TextBlock } from '../types'
import { generateId } from '../lib/id'
import { supabase } from '../lib/supabase'
import { logError } from '../lib/db'

export const CHARACTER_COLORS = [
  '#EF4444', '#F97316', '#EAB308', '#22C55E',
  '#06B6D4', '#6366F1', '#EC4899', '#8B5CF6',
]

const DIALOGUE_PATTERN = /「([^」]*)」[（(]([^）)]+)[）)]/g

interface CharacterState {
  characters: Character[]
  dialogueTags: DialogueTag[]

  load: () => Promise<void>

  addCharacter: (projectId: string, name: string, color?: string) => string
  updateCharacter: (id: string, updates: Partial<Character>) => void
  archiveCharacter: (id: string) => void
  parseDialoguesFromBlocks: (projectId: string, blocks: TextBlock[]) => void

  getCharacters: (projectId: string) => Character[]
  getTagsForBlock: (blockId: string) => DialogueTag[]
  getTagsForCharacter: (characterId: string) => DialogueTag[]
}

export const useCharacterStore = create<CharacterState>()((set, get) => ({
  characters: [],
  dialogueTags: [],

  load: async () => {
    const [{ data: characters }, { data: dialogueTags }] = await Promise.all([
      supabase.from('characters').select('*').eq('is_archived', false),
      supabase.from('dialogue_tags').select('*'),
    ])
    set({
      characters: (characters ?? []) as Character[],
      dialogueTags: (dialogueTags ?? []) as DialogueTag[],
    })
  },

  addCharacter: (projectId, name, color) => {
    const id = generateId()
    const existing = get().characters.filter(c => c.project_id === projectId)
    const character: Character = {
      id,
      project_id: projectId,
      name,
      description: null,
      color: color ?? CHARACTER_COLORS[existing.length % CHARACTER_COLORS.length],
      image_id: null,
      is_archived: false,
      created_at: new Date().toISOString(),
    }
    set(state => ({ characters: [...state.characters, character] }))
    supabase.from('characters').insert(character)
      .then(({ error }) => { if (error) logError('addCharacter', error) })
    return id
  },

  updateCharacter: (id, updates) => {
    set(state => ({
      characters: state.characters.map(c => c.id === id ? { ...c, ...updates } : c),
    }))
    supabase.from('characters').update(updates).eq('id', id)
      .then(({ error }) => { if (error) logError('updateCharacter', error) })
  },

  archiveCharacter: (id) => {
    set(state => ({
      characters: state.characters.map(c => c.id === id ? { ...c, is_archived: true } : c),
      dialogueTags: state.dialogueTags.filter(t => t.character_id !== id),
    }))
    supabase.from('characters').update({ is_archived: true }).eq('id', id)
      .then(({ error }) => { if (error) logError('archiveCharacter', error) })
    supabase.from('dialogue_tags').delete().eq('character_id', id)
      .then(({ error }) => { if (error) logError('archiveCharacter/tags', error) })
  },

  parseDialoguesFromBlocks: (projectId, blocks) => {
    const chars = get().characters.filter(c => c.project_id === projectId && !c.is_archived)
    if (chars.length === 0) return

    const blockIds = new Set(blocks.map(b => b.id))
    const newTags: DialogueTag[] = []

    for (const block of blocks) {
      const text = block.content
      let match: RegExpExecArray | null
      DIALOGUE_PATTERN.lastIndex = 0

      while ((match = DIALOGUE_PATTERN.exec(text)) !== null) {
        const dialogueText = match[0]
        const charName = match[2]
        const character = chars.find(c => c.name === charName || charName.includes(c.name))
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

    // 対象ブロックのタグを削除して再挿入
    supabase.from('dialogue_tags')
      .delete()
      .in('text_block_id', Array.from(blockIds))
      .then(({ error }) => {
        if (error) { logError('parseDialogues/delete', error); return }
        if (newTags.length === 0) return
        supabase.from('dialogue_tags').insert(newTags)
          .then(({ error }) => { if (error) logError('parseDialogues/insert', error) })
      })
  },

  getCharacters: (projectId) =>
    get().characters.filter(c => c.project_id === projectId && !c.is_archived),

  getTagsForBlock: (blockId) =>
    get().dialogueTags.filter(t => t.text_block_id === blockId),

  getTagsForCharacter: (characterId) =>
    get().dialogueTags.filter(t => t.character_id === characterId),
}))
