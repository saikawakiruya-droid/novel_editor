import { useState } from 'react'
import { useAuthStore } from '../../store/useAuthStore'

export function AuthPage() {
  const { signIn, signUp, sendPasswordResetEmail, updatePassword, passwordRecovery } = useAuthStore()
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setLoading(true)

    if (passwordRecovery) {
      if (password !== passwordConfirm) {
        setError('パスワードが一致しません')
        setLoading(false)
        return
      }
      const err = await updatePassword(password)
      if (err) setError(err)
      else setInfo('パスワードを変更しました')
    } else if (mode === 'login') {
      const err = await signIn(email, password)
      if (err) setError(err)
    } else if (mode === 'signup') {
      const err = await signUp(email, password)
      if (err) {
        setError(err)
      } else {
        setInfo('確認メールを送信しました。メールのリンクをクリックしてからログインしてください。')
        setMode('login')
      }
    } else if (mode === 'reset') {
      const err = await sendPasswordResetEmail(email)
      if (err) {
        setError(err)
      } else {
        setInfo('パスワード再設定メールを送信しました。メールのリンクをクリックしてください。')
      }
    }

    setLoading(false)
  }

  const switchMode = (next: 'login' | 'signup' | 'reset') => {
    setMode(next)
    setError(null)
    setInfo(null)
    setEmail('')
    setPassword('')
    setPasswordConfirm('')
  }

  if (passwordRecovery) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <h1 className="text-xl font-bold text-gray-800 mb-1">novel editor</h1>
          <p className="text-sm text-gray-500 mb-6">新しいパスワードを設定</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">新しいパスワード</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="6文字以上"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">パスワード（確認）</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordConfirm}
                onChange={e => setPasswordConfirm(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="同じパスワードを入力"
              />
            </div>

            {error && (
              <p className="text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
            {info && (
              <p className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                {info}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg py-2.5 transition-colors"
            >
              {loading ? '処理中...' : 'パスワードを変更する'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <h1 className="text-xl font-bold text-gray-800 mb-1">novel editor</h1>
        <p className="text-sm text-gray-500 mb-6">
          {mode === 'login' ? 'ログイン' : mode === 'signup' ? 'アカウント作成' : 'パスワード再設定'}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode !== 'reset' && (
            <>
              <div>
                <label className="block text-xs text-gray-500 mb-1">メールアドレス</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">パスワード</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder="6文字以上"
                />
              </div>
            </>
          )}

          {mode === 'reset' && (
            <div>
              <label className="block text-xs text-gray-500 mb-1">メールアドレス</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="you@example.com"
              />
            </div>
          )}

          {error && (
            <p className="text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          {info && (
            <p className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg py-2.5 transition-colors"
          >
            {loading
              ? '処理中...'
              : mode === 'login'
              ? 'ログイン'
              : mode === 'signup'
              ? 'アカウント作成'
              : '再設定メールを送信'}
          </button>
        </form>

        <div className="mt-4 flex flex-col items-center gap-2">
          {mode === 'login' && (
            <>
              <button
                className="text-xs text-blue-600 hover:underline"
                onClick={() => switchMode('signup')}
              >
                アカウントをお持ちでない方はこちら
              </button>
              <button
                className="text-xs text-gray-400 hover:underline"
                onClick={() => switchMode('reset')}
              >
                パスワードをお忘れの方
              </button>
            </>
          )}
          {(mode === 'signup' || mode === 'reset') && (
            <button
              className="text-xs text-blue-600 hover:underline"
              onClick={() => switchMode('login')}
            >
              ログインに戻る
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
