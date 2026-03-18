// 画像ファイルの実体を base64 として localStorage に保存
// Phase 9 で Supabase Storage に移行予定

const PREFIX = 'novel_editor_img_'

export function saveImageData(id: string, dataUrl: string): void {
  try {
    localStorage.setItem(PREFIX + id, dataUrl)
  } catch {
    console.warn('画像保存失敗 (localStorage 容量超過の可能性)')
  }
}

export function getImageData(id: string): string | null {
  return localStorage.getItem(PREFIX + id)
}

export function deleteImageData(id: string): void {
  localStorage.removeItem(PREFIX + id)
}
