import { useState } from 'react'
import { Dashboard } from './components/Dashboard/Dashboard'

type Page = 'dashboard' | 'projects'

export default function App() {
  const [page, setPage] = useState<Page>('dashboard')
  const [promotedId, setPromotedId] = useState<string | null>(null)

  const handleProjectCreated = (id: string) => {
    setPromotedId(id)
    setPage('projects')
    setTimeout(() => setPromotedId(null), 3000)
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* グローバルナビ */}
      <header className="flex items-center gap-4 px-4 py-2 bg-white border-b border-gray-200 shrink-0">
        <span className="font-bold text-gray-800 text-sm tracking-wide">novel editor</span>
        <nav className="flex gap-1 ml-4">
          <button
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
              page === 'dashboard' ? 'bg-gray-100 font-medium' : 'hover:bg-gray-50 text-gray-600'
            }`}
            onClick={() => setPage('dashboard')}
          >
            ダッシュボード
          </button>
          <button
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
              page === 'projects' ? 'bg-gray-100 font-medium' : 'hover:bg-gray-50 text-gray-600'
            }`}
            onClick={() => setPage('projects')}
          >
            プロジェクト
          </button>
        </nav>
      </header>

      {/* トースト通知 */}
      {promotedId && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-green-600 text-white text-sm px-4 py-2 rounded-lg shadow-lg">
          プロジェクトを作成しました
        </div>
      )}

      {/* メインコンテンツ */}
      <main className="flex-1 overflow-hidden">
        {page === 'dashboard' && (
          <Dashboard onProjectCreated={handleProjectCreated} />
        )}
        {page === 'projects' && (
          <div className="p-6 text-gray-500">プロジェクト一覧（Phase 3 で実装）</div>
        )}
      </main>
    </div>
  )
}
