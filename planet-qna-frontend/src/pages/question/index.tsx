import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getQuestionDetail, updateQuestion, deleteQuestion } from '@/api/question'
import { getAnswerList, createAnswer, acceptAnswer, deleteAnswer } from '@/api/answer'
import { voteQuestion, voteAnswer } from '@/api/vote'
import { useUserStore } from '@/store/userStore'
import { formatTime } from '@/utils/format'
import VoteButton from '@/components/ui/VoteButton'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import type { QuestionDetail, AnswerListItem } from '@/types'

export default function QuestionPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useUserStore()
  const [question, setQuestion] = useState<QuestionDetail | null>(null)
  const [answers, setAnswers] = useState<AnswerListItem[]>([])
  const [answerContent, setAnswerContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [questionVote, setQuestionVote] = useState({ votes: 0, voted: false })
  const [answerVotes, setAnswerVotes] = useState<Map<number, { votes: number; voted: boolean }>>(new Map())
  const [voteLoading, setVoteLoading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [showDeleteQuestion, setShowDeleteQuestion] = useState(false)
  const [showDeleteAnswer, setShowDeleteAnswer] = useState<number | null>(null)

  const fetchData = async () => {
    if (!id) return
    setLoading(true)
    try {
      const [qRes, aRes] = await Promise.all([
        getQuestionDetail(Number(id)),
        getAnswerList(Number(id)),
      ])
      const q = qRes.data.data
      setQuestion(q)
      setQuestionVote({ votes: q.votes, voted: false })
      setAnswers(aRes.data.data.list)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [id])

  const handleVoteQuestion = useCallback(async () => {
    if (!user) { navigate(`/login?redirect=${encodeURIComponent(`/question/${id}`)}`); return }
    if (voteLoading) return
    setVoteLoading(true)
    const prev = questionVote
    setQuestionVote({ votes: prev.voted ? prev.votes - 1 : prev.votes + 1, voted: !prev.voted })
    try {
      const res = await voteQuestion(Number(id))
      setQuestionVote({ votes: res.data.data.votes, voted: res.data.data.voted })
    } catch { setQuestionVote(prev) } finally { setVoteLoading(false) }
  }, [user, id, voteLoading, questionVote, navigate])

  const handleVoteAnswer = useCallback(async (answerId: number) => {
    if (!user) { navigate(`/login?redirect=${encodeURIComponent(`/question/${id}`)}`); return }
    if (voteLoading) return
    setVoteLoading(true)
    const prev = answerVotes.get(answerId) || { votes: 0, voted: false }
    setAnswerVotes(new Map(answerVotes).set(answerId, { votes: prev.voted ? prev.votes - 1 : prev.votes + 1, voted: !prev.voted }))
    try {
      const res = await voteAnswer(answerId)
      setAnswerVotes(new Map(answerVotes).set(answerId, { votes: res.data.data.votes, voted: res.data.data.voted }))
    } catch { setAnswerVotes(new Map(answerVotes).set(answerId, prev)) } finally { setVoteLoading(false) }
  }, [user, id, voteLoading, answerVotes, navigate])

  const handleStartEdit = () => { if (!question) return; setEditTitle(question.title); setEditContent(question.content); setEditing(true) }
  const handleSaveEdit = async () => {
    if (!id || !editTitle.trim() || editContent.length < 20) return
    try { await updateQuestion(Number(id), { title: editTitle, content: editContent }); setEditing(false); fetchData() } catch {}
  }
  const handleDeleteQuestion = async () => { if (!id) return; try { await deleteQuestion(Number(id)); navigate('/', { replace: true }) } catch {} }
  const handleDeleteAnswer = async (answerId: number) => { if (!id) return; try { await deleteAnswer(Number(id), answerId); setShowDeleteAnswer(null); fetchData() } catch {} }
  const handleAnswer = async (e: React.FormEvent) => {
    e.preventDefault(); if (!id || answerContent.length < 20) return; setSubmitting(true)
    try { await createAnswer(Number(id), { content: answerContent }); setAnswerContent(''); fetchData() } catch {} finally { setSubmitting(false) }
  }
  const handleAccept = async (answerId: number) => { if (!id) return; try { await acceptAnswer(Number(id), answerId); fetchData() } catch {} }

  const canEdit = user && question && user.id === question.author.id && question.answersCount === 0
  const canDelete = user && question && (user.id === question.author.id || user.isAdmin)

  if (loading) return <div className="text-center py-12" style={{ color: '#94A3B8' }}>加载中...</div>
  if (!question) return <div className="text-center py-12" style={{ color: '#94A3B8' }}>问题不存在</div>

  return (
    <div className="max-w-2xl mx-auto">
      <div className="p-6 mb-6 neon-glow" style={{ background: '#12121A', borderRadius: '6px' }}>
        {editing ? (
          <div className="flex flex-col gap-3 mb-4">
            <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
              className="w-full px-4 py-2.5 font-semibold text-lg outline-none"
              style={{ background: '#161622', color: '#FFFFFF', border: '1px solid rgba(0, 240, 255, 0.3)', borderRadius: '4px' }} />
            <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} rows={10}
              className="w-full px-4 py-2.5 text-sm outline-none resize-y"
              style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.3)', borderRadius: '4px' }} />
            <div className="flex gap-2 self-end">
              <button onClick={() => setEditing(false)} className="px-4 py-1.5 text-sm cursor-pointer"
                style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}>取消</button>
              <button onClick={handleSaveEdit} className="px-4 py-1.5 text-sm cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #00F0FF, #00C4D4)', color: '#0A0A0F', border: 'none', borderRadius: '4px', fontWeight: 600 }}>保存</button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-xl font-semibold mb-3" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)', letterSpacing: '0.02em' }}>{question.title}</h1>
            <div className="flex items-center gap-4 text-xs mb-4 flex-wrap" style={{ color: '#94A3B8' }}>
              <span className="flex items-center gap-1">
                <div className="w-5 h-5 flex items-center justify-center text-[10px] font-medium"
                  style={{ background: 'rgba(0, 240, 255, 0.1)', color: '#00F0FF', borderRadius: '4px', border: '1px solid rgba(0, 240, 255, 0.2)' }}>
                  {question.author.username[0]}
                </div>
                {question.author.username}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{formatTime(question.createdAt)}</span>
              <span className="flex items-center gap-1"><i className="fa-regular fa-eye" style={{ fontSize: '20px' }}></i>{question.views}</span>
              <span className="flex items-center gap-1"><i className="fa-regular fa-comment" style={{ fontSize: '20px' }}></i>{question.answersCount}</span>
              <VoteButton votes={questionVote.votes} voted={questionVote.voted} onVote={handleVoteQuestion} loading={voteLoading} />
              {question.isSolved && <span className="font-medium flex items-center gap-1" style={{ color: '#00FF88' }}><i className="fa-solid fa-circle-check" style={{ fontSize: '20px' }}></i>已解决</span>}
              {canEdit && (
                <button onClick={handleStartEdit} className="flex items-center gap-1 text-xs bg-transparent border-none cursor-pointer hover:underline ml-auto" style={{ color: '#00F0FF' }}>
                  <i className="fa-solid fa-pen" style={{ fontSize: '20px' }}></i>编辑
                </button>
              )}
              {canDelete && (
                <button onClick={() => setShowDeleteQuestion(true)} className="flex items-center gap-1 text-xs bg-transparent border-none cursor-pointer hover:underline" style={{ color: '#FF3366' }}>
                  <i className="fa-solid fa-trash" style={{ fontSize: '20px' }}></i>删除
                </button>
              )}
            </div>
            <div className="flex gap-2 mb-4">
              {question.tags.map((tag) => (
                <span key={tag.id} className="px-2 py-0.5 text-xs font-medium"
                  style={{ backgroundColor: `${tag.color}18`, color: tag.color, borderRadius: '4px', border: `1px solid ${tag.color}30` }}>
                  {tag.name}
                </span>
              ))}
            </div>
            <div className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#E2E8F0' }}>{question.content}</div>
          </>
        )}
      </div>

      <h2 className="font-medium text-base mb-4" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>{answers.length} 个回答</h2>

      <div className="flex flex-col gap-4 mb-6">
        {answers.map((a) => {
          const av = answerVotes.get(a.id) || { votes: a.votes, voted: false }
          const canDeleteAnswer = user && (user.id === a.author.id || user.id === question.author.id || user.isAdmin)
          return (
            <div key={a.id} className="p-5 neon-glow" style={{
              background: '#12121A', borderRadius: '6px',
              border: a.isAccepted ? '1px solid rgba(0, 255, 136, 0.3)' : undefined,
              boxShadow: a.isAccepted ? '0 0 20px rgba(0, 255, 136, 0.1)' : undefined,
            }}>
              <div className="flex items-center gap-2 mb-3 text-xs" style={{ color: '#94A3B8' }}>
                <div className="w-5 h-5 flex items-center justify-center text-[10px] font-medium"
                  style={{ background: 'rgba(0, 240, 255, 0.1)', color: '#00F0FF', borderRadius: '4px', border: '1px solid rgba(0, 240, 255, 0.2)' }}>{a.author.username[0]}</div>
                <span>{a.author.username}</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{formatTime(a.createdAt)}</span>
                {a.isAccepted && <span className="font-medium flex items-center gap-1" style={{ color: '#00FF88' }}><i className="fa-solid fa-circle-check" style={{ fontSize: '20px' }}></i>最佳答案</span>}
              </div>
              <div className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#E2E8F0' }}>{a.content}</div>
              <div className="flex items-center gap-3 mt-3">
                <VoteButton votes={av.votes} voted={av.voted} onVote={() => handleVoteAnswer(a.id)} loading={voteLoading} />
                {user?.id === question.author.id && !a.isAccepted && !question.isSolved && (
                  <button onClick={() => handleAccept(a.id)} className="flex items-center gap-1 text-xs bg-transparent border-none cursor-pointer hover:underline" style={{ color: '#00FF88' }}>
                    <i className="fa-solid fa-circle-check" style={{ fontSize: '20px' }}></i>采纳
                  </button>
                )}
                {canDeleteAnswer && (
                  <button onClick={() => setShowDeleteAnswer(a.id)} className="flex items-center gap-1 text-xs bg-transparent border-none cursor-pointer hover:underline ml-auto" style={{ color: '#FF3366' }}>
                    <i className="fa-solid fa-trash" style={{ fontSize: '20px' }}></i>删除
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {user && (
        <div className="p-5 neon-glow" style={{ background: '#12121A', borderRadius: '6px' }}>
          <h3 className="font-medium text-sm mb-3" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>写下你的回答</h3>
          <form onSubmit={handleAnswer} className="flex flex-col gap-3">
            <textarea value={answerContent} onChange={(e) => setAnswerContent(e.target.value)} placeholder="请输入你的回答（至少 20 个字符）" rows={6}
              className="w-full px-4 py-2.5 text-sm outline-none transition-colors resize-y"
              style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.5)'; e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 240, 255, 0.15)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.15)'; e.currentTarget.style.boxShadow = 'none' }} />
            <button type="submit" disabled={submitting || answerContent.length < 20}
              className="self-end flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-none cursor-pointer transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #00F0FF, #00C4D4)', color: '#0A0A0F', borderRadius: '4px', fontWeight: 600, boxShadow: '0 0 15px rgba(0, 240, 255, 0.3)' }}>
              <i className="fa-solid fa-paper-plane" style={{ fontSize: '20px' }}></i>
              {submitting ? '提交中...' : '提交回答'}
            </button>
          </form>
        </div>
      )}

      <ConfirmDialog open={showDeleteQuestion} title="删除问题" message="确定要删除这个问题吗？此操作不可撤销。" onConfirm={handleDeleteQuestion} onCancel={() => setShowDeleteQuestion(false)} />
      <ConfirmDialog open={showDeleteAnswer !== null} title="删除回答" message="确定要删除这条回答吗？此操作不可撤销。" onConfirm={() => showDeleteAnswer && handleDeleteAnswer(showDeleteAnswer)} onCancel={() => setShowDeleteAnswer(null)} />
    </div>
  )
}
