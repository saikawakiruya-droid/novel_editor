import { useState, useEffect } from 'react'
import { Dashboard } from './components/Dashboard/Dashboard'
import { ProjectList } from './components/ProjectList/ProjectList'
import { ProjectWorkspace } from './components/Project/ProjectWorkspace'
import { AuthPage } from './components/Auth/AuthPage'
import { HelpPage } from './components/Help/HelpPage'
import { useAuthStore } from './store/useAuthStore'
import { useToastStore } from './store/useToastStore'
import { startRealtime, stopRealtime } from './lib/realtime'
import { useProjectStore } from './store/useProjectStore'
import { useStickyStore } from './store/useStickyStore'
import { useBlockStore } from './store/useBlockStore'
import { usePlotStore } from './store/usePlotStore'
import { useDraftStore } from './store/useDraftStore'
import { useCharacterStore } from './store/useCharacterStore'
import { useImageStore } from './store/useImageStore'
import { useTaskStore } from './store/useTaskStore'
import { useMemoStore } from './store/useMemoStore'
import { useCollabStore } from './store/useCollabStore'

type Page =
  | { name: 'dashboard' }
  | { name: 'projects' }
  | { name: 'project'; id: string }
  | { name: 'help' }

export default function App() {
  const { user, loading, init, signOut, passwordRecovery } = useAuthStore()
  const { toasts, removeToast } = useToastStore()
  const [page, setPage] = useState<Page>({ name: 'dashboard' })
  const [toast, setToast] = useState<string | null>(null)
  const [dataLoading, setDataLoading] = useState(false)

  useEffect(() => {
    init()
  }, [init])

  // ログイン後に全データをロード＋リアルタイム開始
  useEffect(() => {
    if (!user) {
      stopRealtime()
      return
    }
    setDataLoading(true)
    Promise.all([
      useProjectStore.getState().load(),
      useStickyStore.getState().load(),
      useBlockStore.getState().load(),
      usePlotStore.getState().load(),
      useDraftStore.getState().load(),
      useCharacterStore.getState().load(),
      useImageStore.getState().load(),
      useTaskStore.getState().load(),
      useMemoStore.getState().load(),
      useCollabStore.getState().load(),
    ]).finally(() => {
      setDataLoading(false)
      startRealtime()
    })
    return () => stopRealtime()
  }, [user?.id])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const handleProjectCreated = (id: string) => {
    setPage({ name: 'project', id })
    showToast('プロジェクトを作成しました')
  }

  const handleSelectProject = (id: string) => {
    setPage({ name: 'project', id })
  }

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-400">読み込み中...</p>
      </div>
    )
  }

  if (!user || passwordRecovery) {
    return <AuthPage />
  }

  return (
    <div className="flex flex-col h-screen">
      {/* グローバルナビ（プロジェクト内は非表示） */}
      {page.name !== 'project' && (
        <header className="flex items-center gap-4 px-4 py-2 bg-white border-b border-gray-200 shrink-0">
          <span className="font-bold text-gray-800 text-sm tracking-wide">novel editor</span>
          {import.meta.env.DEV && (
            <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-orange-100 text-orange-600 border border-orange-200">DEV</span>
          )}
          <nav className="flex gap-1 ml-4">
            <NavBtn
              label="ダッシュボード"
              active={page.name === 'dashboard'}
              onClick={() => setPage({ name: 'dashboard' })}
            />
            <NavBtn
              label="プロジェクト"
              active={page.name === 'projects'}
              onClick={() => setPage({ name: 'projects' })}
            />
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button
              className={`text-xs px-2 py-1 rounded transition-colors ${
                page.name === 'help'
                  ? 'bg-gray-100 text-gray-700 font-medium'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              }`}
              onClick={() => setPage({ name: 'help' })}
              title="使い方"
            >
              使い方
            </button>
            <span className="text-xs text-gray-400 hidden sm:block">{user.email}</span>
            <button
              className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100"
              onClick={() => signOut()}
            >
              ログアウト
            </button>
          </div>
        </header>
      )}

      {/* 成功トースト */}
      {toast && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-green-600 text-white text-sm px-4 py-2 rounded-lg shadow-lg pointer-events-none">
          {toast}
        </div>
      )}

      {/* グローバルトースト（エラー・情報） */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 items-end">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg shadow-lg text-sm text-white max-w-xs cursor-pointer ${
              t.type === 'error' ? 'bg-red-500' : t.type === 'success' ? 'bg-green-600' : 'bg-gray-700'
            }`}
            onClick={() => removeToast(t.id)}
          >
            <span className="shrink-0">{t.type === 'error' ? '⚠' : t.type === 'success' ? '✓' : 'ℹ'}</span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* メインコンテンツ */}
      <main className="flex-1 overflow-hidden">
        {page.name === 'dashboard' && (
          <Dashboard onProjectCreated={handleProjectCreated} />
        )}
        {page.name === 'projects' && (
          <div className="h-full overflow-y-auto">
            <ProjectList onSelect={handleSelectProject} />
          </div>
        )}
        {page.name === 'project' && (
          <ProjectWorkspace
            projectId={page.id}
            onBack={() => setPage({ name: 'projects' })}
          />
        )}
        {page.name === 'help' && <HelpPage />}
      </main>
    </div>
  )
}

function NavBtn({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
        active ? 'bg-gray-100 font-medium text-gray-900' : 'text-gray-600 hover:bg-gray-50'
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  )
}
