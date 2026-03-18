import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Image, ImageCategory } from '../types'
import { generateId } from '../lib/id'
import { saveImageData, deleteImageData } from '../lib/imageStorage'

interface ImageState {
  images: Image[]

  // ファイルを受け取り base64 変換 → 保存、Image レコードを返す
  addImage: (
    projectId: string,
    file: File,
    category: ImageCategory,
    caption?: string
  ) => Promise<string>

  updateImage: (id: string, updates: Partial<Pick<Image, 'category' | 'caption'>>) => void
  deleteImage: (id: string) => void

  getImages: (projectId: string) => Image[]
  getImage: (id: string) => Image | undefined
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export const useImageStore = create<ImageState>()(
  persist(
    (set, get) => ({
      images: [],

      addImage: async (projectId, file, category, caption) => {
        const id = generateId()
        const dataUrl = await fileToDataUrl(file)
        saveImageData(id, dataUrl)

        const image: Image = {
          id,
          project_id: projectId,
          storage_path: '',     // Phase 9 で Supabase Storage パスに
          url: dataUrl,         // Phase 9 で Supabase URL に
          category,
          caption: caption ?? null,
          created_at: new Date().toISOString(),
        }

        set(state => ({ images: [...state.images, image] }))
        return id
      },

      updateImage: (id, updates) => {
        set(state => ({
          images: state.images.map(img => img.id === id ? { ...img, ...updates } : img),
        }))
      },

      deleteImage: (id) => {
        deleteImageData(id)
        set(state => ({ images: state.images.filter(img => img.id !== id) }))
      },

      getImages: (projectId) =>
        get().images.filter(img => img.project_id === projectId),

      getImage: (id) =>
        get().images.find(img => img.id === id),
    }),
    { name: 'novel_editor_images' }
  )
)
