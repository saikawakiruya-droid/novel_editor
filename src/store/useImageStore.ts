import { create } from 'zustand'
import type { Image, ImageCategory } from '../types'
import { generateId } from '../lib/id'
import { supabase } from '../lib/supabase'
import { logError } from '../lib/db'
import { getImageData, deleteImageData } from '../lib/imageStorage'
import { useAuthStore } from './useAuthStore'

const BUCKET = 'images'

interface ImageState {
  images: Image[]

  load: () => Promise<void>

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

function getExt(file: File): string {
  return file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
}

function storagePath(userId: string, imageId: string, ext: string): string {
  return `${userId}/${imageId}.${ext}`
}

export const useImageStore = create<ImageState>()((set, get) => ({
  images: [],

  load: async () => {
    const { data } = await supabase.from('images').select('*')
    if (!data) return

    // storage_path があれば公開URLを生成、なければ localStorage fallback
    const images: Image[] = (data as Image[]).map(img => {
      if (img.storage_path) {
        const { data: urlData } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(img.storage_path)
        return { ...img, url: urlData.publicUrl }
      }
      // 旧データ（localStorage）はローカルから取得
      return { ...img, url: getImageData(img.id) ?? '' }
    })

    set({ images })
  },

  addImage: async (projectId, file, category, caption) => {
    const id = generateId()
    const userId = useAuthStore.getState().user?.id ?? ''
    const ext = getExt(file)
    const path = storagePath(userId, id, ext)

    // Supabase Storage にアップロード
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { contentType: file.type })

    let url = ''
    if (uploadError) {
      logError('addImage/upload', uploadError)
      // フォールバック: localStorage に保存
      const { saveImageData } = await import('../lib/imageStorage')
      const reader = new FileReader()
      url = await new Promise(resolve => {
        reader.onload = () => resolve(reader.result as string)
        reader.readAsDataURL(file)
      })
      saveImageData(id, url)
    } else {
      const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path)
      url = urlData.publicUrl
    }

    const image: Image = {
      id,
      project_id: projectId,
      storage_path: uploadError ? '' : path,
      url,
      category,
      caption: caption ?? null,
      created_at: new Date().toISOString(),
    }

    set(state => ({ images: [...state.images, image] }))

    supabase.from('images').insert({ ...image, url: uploadError ? '' : url })
      .then(({ error }) => { if (error) logError('addImage/db', error) })

    return id
  },

  updateImage: (id, updates) => {
    set(state => ({
      images: state.images.map(img => img.id === id ? { ...img, ...updates } : img),
    }))
    supabase.from('images').update(updates).eq('id', id)
      .then(({ error }) => { if (error) logError('updateImage', error) })
  },

  deleteImage: (id) => {
    const img = get().images.find(i => i.id === id)

    set(state => ({ images: state.images.filter(i => i.id !== id) }))

    // Storage から削除
    if (img?.storage_path) {
      supabase.storage.from(BUCKET).remove([img.storage_path])
        .then(({ error }) => { if (error) logError('deleteImage/storage', error) })
    } else {
      deleteImageData(id)
    }

    supabase.from('images').delete().eq('id', id)
      .then(({ error }) => { if (error) logError('deleteImage/db', error) })
  },

  getImages: (projectId) =>
    get().images.filter(img => img.project_id === projectId),

  getImage: (id) =>
    get().images.find(img => img.id === id),
}))
