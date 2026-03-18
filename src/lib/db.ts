// Supabase CRUD のエラーをコンソールに出しトーストで通知
export function logError(op: string, error: unknown) {
  console.error(`[db] ${op}:`, error)
  // 循環 import を避けるため動的 import
  import('../store/useToastStore').then(({ useToastStore }) => {
    useToastStore.getState().addToast(`同期エラー: ${op}`, 'error')
  })
}
