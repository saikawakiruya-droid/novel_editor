import { useState } from 'react'
import { Dashboard } from './components/Dashboard/Dashboard'
import { ProjectList } from './components/ProjectList/ProjectList'
import { ProjectWorkspace } from './components/Project/ProjectWorkspace'

type Page =
  | { name: 'dashboard' }
  | { name: 'projects' }
  | { name: 'project'; id: string }

export default function App() {
  const [page, setPage] = useState<Page>({ name: 'dashboard' })
  const [toast, setToast] = useState<string | null>(null)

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

  return (
    <div className="flex flex-col h-screen">
      {/* グローバルナビ（プロジェクト内は非表示） */}
      {page.name !== 'project' && (
        <header className="flex items-center gap-4 px-4 py-2 bg-white border-b border-gray-200 shrink-0">
          <span className="font-bold text-gray-800 text-sm tracking-wide">novel editor</span>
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
        </header>
      )}

      {/* トースト */}
      {toast && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-green-600 text-white text-sm px-4 py-2 rounded-lg shadow-lg pointer-events-none">
          {toast}
        </div>
      )}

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
