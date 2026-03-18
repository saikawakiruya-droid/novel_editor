export function generateId(): string {
  // crypto.randomUUID は HTTPS または localhost のみ利用可能
  // LAN IP経由（HTTP）でもアクセスできるようフォールバックを用意
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  // フォールバック: UUID v4 相当
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}
