import { useEffect, useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useUserStore } from '@/store/userStore'
import { changePassword, updateMe, uploadAvatar, getMyQuestions, getMyAnswers } from '@/api/user'
import { getMyRecords } from '@/api/points'
import { formatTime } from '@/utils/format'
import QuestionCard from '@/components/business/QuestionCard'
import AnswerCard from '@/components/business/AnswerCard'
import { changePasswordSchema, type ChangePasswordFormData } from '@/validations/auth.schema'
import type { PointsRecord, QuestionListItem, AnswerListItem } from '@/types'

type TabKey = 'info' | 'myQuestions' | 'myAnswers' | 'points' | 'password'

const tabs = [
  { key: 'info', label: '个人信息', icon: 'fa-regular fa-user' },
  { key: 'myQuestions', label: '我的提问', icon: 'fa-regular fa-comment' },
  { key: 'myAnswers', label: '我的回答', icon: 'fa-regular fa-file-lines' },
  { key: 'points', label: '积分记录', icon: 'fa-regular fa-star' },
  { key: 'password', label: '修改密码', icon: 'fa-solid fa-shield-halved' },
] as const

export default function UserPage() {
  const { user, fetchUser } = useUserStore()
  const [activeTab, setActiveTab] = useState<TabKey>('info')
  const [records, setRecords] = useState<PointsRecord[]>([])
  const [myQuestions, setMyQuestions] = useState<QuestionListItem[]>([])
  const [myAnswers, setMyAnswers] = useState<AnswerListItem[]>([])
  const [myQuestionsPage, setMyQuestionsPage] = useState(1)
  const [myAnswersPage, setMyAnswersPage] = useState(1)
  const [myQuestionsTotal, setMyQuestionsTotal] = useState(0)
  const [myAnswersTotal, setMyAnswersTotal] = useState(0)
  const [editingUsername, setEditingUsername] = useState(false)
  const [usernameValue, setUsernameValue] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [pwdMsg, setPwdMsg] = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  })

  useEffect(() => { fetchUser() }, [])

  useEffect(() => {
    if (activeTab === 'points') { getMyRecords().then((res) => setRecords(res.data.data)).catch(() => {}) }
    if (activeTab === 'myQuestions') { getMyQuestions({ page: myQuestionsPage, pageSize: 10 }).then((res) => { setMyQuestions(res.data.data.list); setMyQuestionsTotal(res.data.data.total) }).catch(() => {}) }
    if (activeTab === 'myAnswers') { getMyAnswers({ page: myAnswersPage, pageSize: 10 }).then((res) => { setMyAnswers(res.data.data.list); setMyAnswersTotal(res.data.data.total) }).catch(() => {}) }
  }, [activeTab, myQuestionsPage, myAnswersPage])

  const handleSaveUsername = async () => {
    if (!usernameValue.trim() || usernameValue === user?.username) { setEditingUsername(false); return }
    try { await updateMe({ username: usernameValue }); await fetchUser(); setEditingUsername(false) } catch {}
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return; setUploading(true)
    try { await uploadAvatar(file); await fetchUser() } catch {} finally { setUploading(false); if (fileInputRef.current) fileInputRef.current.value = '' }
  }

  const onChangePassword = async (data: ChangePasswordFormData) => {
    setPwdMsg(''); try { await changePassword(data); setPwdMsg('密码修改成功') } catch (err) { setPwdMsg(err instanceof Error ? err.message : '修改失败') }
  }

  if (!user) return <div className="text-center py-12" style={{ color: '#94A3B8' }}>加载中...</div>

  const inputStyle = { background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }
  const focusStyle = (e: React.FocusEvent<HTMLInputElement>) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.5)'; e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 240, 255, 0.15)' }
  const blurStyle = (e: React.FocusEvent<HTMLInputElement>) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.15)'; e.currentTarget.style.boxShadow = 'none' }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex gap-3 mb-6 flex-wrap">
        {tabs.map(({ key, label, icon }) => (
          <button key={key} onClick={() => setActiveTab(key)} className="flex items-center gap-1.5 px-4 py-2 text-sm cursor-pointer transition-all"
            style={{
              background: activeTab === key ? 'linear-gradient(135deg, #00F0FF, #00C4D4)' : '#161622',
              color: activeTab === key ? '#0A0A0F' : '#94A3B8',
              border: activeTab === key ? 'none' : '1px solid rgba(0, 240, 255, 0.1)',
              borderRadius: '4px',
              fontWeight: activeTab === key ? 600 : 400,
              boxShadow: activeTab === key ? '0 0 15px rgba(0, 240, 255, 0.3)' : 'none',
            }}>
            <i className={icon} style={{ fontSize: '20px' }}></i>
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'info' && (
        <div className="p-6 neon-glow" style={{ background: '#12121A', borderRadius: '6px' }}>
          <div className="flex items-center gap-4 mb-6">
            <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
              className="relative w-16 h-16 flex items-center justify-center overflow-hidden cursor-pointer border-none group"
              style={{ background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.2)', borderRadius: '4px' }}>
              {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : <i className="fa-regular fa-user" style={{ color: '#00F0FF', fontSize: '32px' }}></i>}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center" style={{ background: 'rgba(0, 0, 0, 0.6)' }}>
                <span className="text-white text-[10px]">{uploading ? '上传中...' : '更换'}</span>
              </div>
            </button>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={handleAvatarUpload} className="hidden" />
            <div>
              {editingUsername ? (
                <div className="flex items-center gap-2">
                  <input type="text" value={usernameValue} onChange={(e) => setUsernameValue(e.target.value)} className="px-3 py-1 text-sm outline-none" style={inputStyle} autoFocus />
                  <button onClick={handleSaveUsername} className="bg-transparent border-none cursor-pointer" style={{ color: '#00FF88' }}><i className="fa-solid fa-check" style={{ fontSize: '20px' }}></i></button>
                  <button onClick={() => setEditingUsername(false)} className="bg-transparent border-none cursor-pointer" style={{ color: '#94A3B8' }}><i className="fa-solid fa-xmark" style={{ fontSize: '20px' }}></i></button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-lg" style={{ color: '#FFFFFF' }}>{user.username}</h2>
                  <button onClick={() => { setUsernameValue(user.username); setEditingUsername(true) }} className="text-xs bg-transparent border-none cursor-pointer hover:underline" style={{ color: '#00F0FF' }}>编辑</button>
                </div>
              )}
              <p className="text-sm" style={{ color: '#94A3B8' }}>{user.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[{ label: '积分', value: user.points }, { label: '角色', value: user.isAdmin ? '管理员' : '普通用户' }, { label: '注册时间', value: formatTime(user.createdAt) }].map((item) => (
              <div key={item.label} className="px-4 py-3" style={{ background: '#161622', border: '1px solid rgba(0, 240, 255, 0.1)', borderRadius: '4px' }}>
                <div className="text-xs mb-1" style={{ color: '#94A3B8' }}>{item.label}</div>
                <div className="font-semibold" style={{ color: '#FFFFFF' }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'myQuestions' && (
        <div>
          {myQuestions.length === 0 ? <div className="text-center py-12" style={{ color: '#94A3B8' }}>暂无提问</div> : (
            <div className="flex flex-col gap-3">{myQuestions.map((q) => <QuestionCard key={q.id} question={q} />)}</div>
          )}
          {myQuestionsTotal > 10 && (
            <div className="flex justify-center gap-2 mt-6">
              <button disabled={myQuestionsPage <= 1} onClick={() => setMyQuestionsPage(myQuestionsPage - 1)} className="px-3 py-1.5 text-sm disabled:opacity-40 cursor-pointer" style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}>上一页</button>
              <span className="px-3 py-1.5 text-sm" style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}>{myQuestionsPage} / {Math.ceil(myQuestionsTotal / 10)}</span>
              <button disabled={myQuestionsPage >= Math.ceil(myQuestionsTotal / 10)} onClick={() => setMyQuestionsPage(myQuestionsPage + 1)} className="px-3 py-1.5 text-sm disabled:opacity-40 cursor-pointer" style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}>下一页</button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'myAnswers' && (
        <div>
          {myAnswers.length === 0 ? <div className="text-center py-12" style={{ color: '#94A3B8' }}>暂无回答</div> : (
            <div className="flex flex-col gap-3">{myAnswers.map((a) => <AnswerCard key={a.id} answer={a} />)}</div>
          )}
          {myAnswersTotal > 10 && (
            <div className="flex justify-center gap-2 mt-6">
              <button disabled={myAnswersPage <= 1} onClick={() => setMyAnswersPage(myAnswersPage - 1)} className="px-3 py-1.5 text-sm disabled:opacity-40 cursor-pointer" style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}>上一页</button>
              <span className="px-3 py-1.5 text-sm" style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}>{myAnswersPage} / {Math.ceil(myAnswersTotal / 10)}</span>
              <button disabled={myAnswersPage >= Math.ceil(myAnswersTotal / 10)} onClick={() => setMyAnswersPage(myAnswersPage + 1)} className="px-3 py-1.5 text-sm disabled:opacity-40 cursor-pointer" style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}>下一页</button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'points' && (
        <div className="p-6 neon-glow" style={{ background: '#12121A', borderRadius: '6px' }}>
          <h2 className="font-medium mb-4" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>积分记录</h2>
          {records.length === 0 ? (
            <div className="text-sm text-center py-6" style={{ color: '#94A3B8' }}>暂无积分记录</div>
          ) : (
            <div className="flex flex-col gap-2">
              {records.map((r) => (
                <div key={r.id} className="flex items-center justify-between py-2 text-sm" style={{ borderBottom: '1px solid rgba(0, 240, 255, 0.08)' }}>
                  <span style={{ color: '#E2E8F0' }}>{r.reason}</span>
                  <span className="font-medium" style={{ color: r.pointsChange > 0 ? '#00FF88' : '#FF3366', fontFamily: 'var(--font-mono)' }}>
                    {r.pointsChange > 0 ? '+' : ''}{r.pointsChange}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'password' && (
        <div className="p-6 neon-glow" style={{ background: '#12121A', borderRadius: '6px' }}>
          <h2 className="font-medium mb-4" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>修改密码</h2>
          {pwdMsg && (
            <div className="text-sm px-4 py-2 mb-4" style={{
              background: pwdMsg.includes('成功') ? 'rgba(0, 255, 136, 0.1)' : 'rgba(255, 51, 102, 0.1)',
              color: pwdMsg.includes('成功') ? '#00FF88' : '#FF3366',
              borderRadius: '4px',
              border: `1px solid ${pwdMsg.includes('成功') ? 'rgba(0, 255, 136, 0.2)' : 'rgba(255, 51, 102, 0.2)'}`,
            }}>{pwdMsg}</div>
          )}
          <form onSubmit={handleSubmit(onChangePassword)} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs mb-1.5" style={{ color: '#94A3B8' }}>旧密码</label>
              <input type="password" {...register('oldPassword')} className="w-full px-4 py-2.5 text-sm outline-none transition-all"
                style={inputStyle} onFocus={focusStyle} onBlur={blurStyle} />
              {errors.oldPassword && <p className="text-xs mt-1" style={{ color: '#FF3366' }}>{errors.oldPassword.message}</p>}
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: '#94A3B8' }}>新密码</label>
              <input type="password" {...register('newPassword')} className="w-full px-4 py-2.5 text-sm outline-none transition-all"
                style={inputStyle} onFocus={focusStyle} onBlur={blurStyle} />
              {errors.newPassword && <p className="text-xs mt-1" style={{ color: '#FF3366' }}>{errors.newPassword.message}</p>}
            </div>
            <button type="submit" className="self-start px-6 py-2.5 text-sm font-medium border-none cursor-pointer transition-all"
              style={{ background: 'linear-gradient(135deg, #00F0FF, #00C4D4)', color: '#0A0A0F', borderRadius: '4px', fontWeight: 600, boxShadow: '0 0 15px rgba(0, 240, 255, 0.3)' }}>确认修改</button>
          </form>
        </div>
      )}
    </div>
  )
}
