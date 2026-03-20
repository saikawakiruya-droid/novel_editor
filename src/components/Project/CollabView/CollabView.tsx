import { useState } from 'react'
import { useCollabStore } from '../../../store/useCollabStore'
import { useAuthStore } from '../../../store/useAuthStore'
import type { MemberRole } from '../../../types'

type Props = { projectId: string }
type Tab = 'members' | 'comments'

const ROLE_LABEL: Record<MemberRole, string> = {
  admin: '管理者',
  editor: '編集者',
  viewer: '閲覧者',
}

const ROLE_COLOR: Record<MemberRole, string> = {
  admin: 'bg-purple-100 text-purple-700',
  editor: 'bg-blue-100 text-blue-700',
  viewer: 'bg-gray-100 text-gray-600',
}

export function CollabView({ projectId }: Props) {
  const { user } = useAuthStore()
  const {
    getMembers, inviteMember, updateRole, removeMember,
    getComments, addComment, resolveComment, deleteComment,
  } = useCollabStore()

  const [tab, setTab] = useState<Tab>('members')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<MemberRole>('editor')
  const [newComment, setNewComment] = useState('')
  const [showResolved, setShowResolved] = useState(false)

  const members = getMembers(projectId)
  const allComments = getComments(projectId)
  const comments = showResolved ? allComments : allComments.filter(c => !c.is_resolved)
  const resolvedCount = allComments.filter(c => c.is_resolved).length

  const handleInvite = () => {
    if (!inviteEmail.trim()) return
    const alreadyExists = members.some(m => m.email === inviteEmail.trim().toLowerCase())
    if (alreadyExists) return
    inviteMember(projectId, inviteEmail.trim(), inviteRole)
    setInviteEmail('')
  }

  const handleAddComment = () => {
    if (!newComment.trim()) return
    addComment(projectId, newComment.trim())
    setNewComment('')
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* タブ */}
      <div className="flex items-center px-4 py-2 border-b border-gray-200 bg-white shrink-0">
        <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
          {(['members', 'comments'] as const).map(t => (
            <button
              key={t}
              className={`px-3 py-1 text-xs rounded-md transition-colors ${
                tab === t
                  ? 'bg-white text-gray-800 shadow-sm font-medium'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setTab(t)}
            >
              {t === 'members'
                ? `メンバー (${members.length + 1})`
                : `コメント (${allComments.filter(c => !c.is_resolved).length})`}
            </button>
          ))}
        </div>
      </div>

      {/* メンバー管理 */}
      {tab === 'members' && (
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 bg-gray-50">
          {/* 招待フォーム */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
            <p className="text-xs font-semibold text-gray-600">メンバーを招待</p>
            <div className="flex gap-2">
              <input
                className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-gray-400"
                placeholder="メールアドレス"
                value={inviteEmail}
                onChange={e => setInviteEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleInvite()}
              />
              <select
                className="text-xs border border-gray-200 rounded-lg px-2 py-2 outline-none focus:border-gray-400 bg-white"
                value={inviteRole}
                onChange={e => setInviteRole(e.target.value as MemberRole)}
              >
                <option value="admin">管理者</option>
                <option value="editor">編集者</option>
                <option value="viewer">閲覧者</option>
              </select>
              <button
                className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white text-xs rounded-lg"
                onClick={handleInvite}
              >
                招待
              </button>
            </div>
            <p className="text-xs text-gray-400">
              招待したメールアドレスでログインすると、次回データ読み込み時にメンバーとして参加できます
            </p>
          </div>

          {/* メンバー一覧 */}
          <div className="space-y-2">
            {/* 自分（オーナー） */}
            <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-gray-800 text-white text-xs flex items-center justify-center font-bold shrink-0">
                {user?.email?.[0]?.toUpperCase() ?? '?'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-800 truncate">{user?.email}</p>
                <p className="text-xs text-gray-400">あなた</p>
              </div>
              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium shrink-0">
                オーナー
              </span>
            </div>

            {members.map(member => (
              <div key={member.id} className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center gap-3 group">
                <div
                  className="w-7 h-7 rounded-full bg-gray-300 text-white text-xs flex items-center justify-center font-bold shrink-0"
                >
                  {member.email[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-800 truncate">{member.email}</p>
                  <p className="text-xs text-gray-400">{member.joined_at.slice(0, 10)} 招待</p>
                </div>
                <select
                  className={`text-xs px-2 py-0.5 rounded-full border-none outline-none cursor-pointer font-medium ${ROLE_COLOR[member.role]}`}
                  value={member.role}
                  onChange={e => updateRole(member.id, e.target.value as MemberRole)}
                >
                  <option value="admin">管理者</option>
                  <option value="editor">編集者</option>
                  <option value="viewer">閲覧者</option>
                </select>
                <button
                  className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-xs transition-opacity"
                  onClick={() => removeMember(member.id)}
                >
                  ✕
                </button>
              </div>
            ))}

            {members.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-4">
                まだメンバーを招待していません
              </p>
            )}
          </div>

          {/* 権限説明 */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs font-semibold text-gray-600 mb-2">権限の説明</p>
            <div className="space-y-1">
              {Object.entries(ROLE_LABEL).map(([role, label]) => (
                <div key={role} className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_COLOR[role as MemberRole]}`}>
                    {label}
                  </span>
                  <span className="text-xs text-gray-500">
                    {role === 'admin' && '全機能の利用・メンバー管理'}
                    {role === 'editor' && 'テキスト・プロット・キャラクターの編集'}
                    {role === 'viewer' && '閲覧のみ（編集不可）'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* コメント */}
      {tab === 'comments' && (
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* コメント投稿 */}
          <div className="px-4 py-3 bg-white border-b border-gray-200 shrink-0">
            <div className="flex gap-2">
              <textarea
                className="flex-1 text-xs border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-gray-400 resize-none"
                rows={2}
                placeholder="プロジェクト全体へのコメント・フィードバックを投稿..."
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleAddComment()
                }}
              />
              <button
                className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-white text-xs rounded-xl self-end"
                onClick={handleAddComment}
              >
                投稿
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">Ctrl+Enter で投稿</p>
          </div>

          {/* フィルター */}
          <div className="px-4 py-2 bg-white border-b border-gray-100 flex items-center justify-between shrink-0">
            <span className="text-xs text-gray-500">
              {comments.length} 件{!showResolved && resolvedCount > 0 && ` (解決済み ${resolvedCount} 件を非表示)`}
            </span>
            {resolvedCount > 0 && (
              <button
                className="text-xs text-gray-400 hover:text-gray-600"
                onClick={() => setShowResolved(v => !v)}
              >
                {showResolved ? '解決済みを非表示' : '解決済みも表示'}
              </button>
            )}
          </div>

          {/* コメント一覧 */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2 bg-gray-50">
            {comments.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <p className="text-sm font-medium">コメントがありません</p>
                <p className="text-xs mt-1">上のフォームからコメントを投稿できます</p>
              </div>
            ) : (
              comments.map(comment => (
                <div
                  key={comment.id}
                  className={`bg-white rounded-xl border p-4 group ${
                    comment.is_resolved ? 'border-gray-100 opacity-60' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 rounded-full bg-gray-600 text-white text-xs flex items-center justify-center font-bold shrink-0">
                      {comment.author_email[0].toUpperCase()}
                    </div>
                    <span className="text-xs text-gray-500 truncate">{comment.author_email}</span>
                    <span className="text-xs text-gray-300 ml-auto shrink-0">
                      {comment.created_at.slice(0, 10)}
                    </span>
                    {comment.is_resolved && (
                      <span className="text-xs text-green-600 shrink-0">✓ 解決済み</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-800 leading-relaxed">{comment.content}</p>
                  <div className="flex gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!comment.is_resolved && (
                      <button
                        className="text-xs text-green-600 hover:text-green-800"
                        onClick={() => resolveComment(comment.id)}
                      >
                        ✓ 解決済みにする
                      </button>
                    )}
                    {comment.user_id === (user?.id ?? '') && (
                      <button
                        className="text-xs text-gray-300 hover:text-red-400"
                        onClick={() => deleteComment(comment.id)}
                      >
                        削除
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
