import { Link } from 'react-router-dom'
import { formatTime } from '@/utils/format'
import type { AnswerListItem } from '@/types'

interface AnswerCardProps {
  answer: AnswerListItem
  questionId?: number
}

export default function AnswerCard({ answer, questionId }: AnswerCardProps) {
  return (
    <div
      className="neon-glow"
      style={{ background: '#12121A', borderRadius: '6px', padding: '20px' }}
    >
      {questionId && (
        <Link
          to={`/question/${questionId}`}
          className="text-xs no-underline hover:underline mb-2 block"
          style={{ color: '#00F0FF' }}
        >
          查看问题 →
        </Link>
      )}
      <div className="flex items-center gap-2 mb-2 text-xs" style={{ color: '#94A3B8' }}>
        <div className="w-5 h-5 flex items-center justify-center text-[10px] font-medium"
          style={{ background: 'rgba(0, 240, 255, 0.1)', color: '#00F0FF', borderRadius: '4px', border: '1px solid rgba(0, 240, 255, 0.2)' }}>
          {answer.author.username[0]}
        </div>
        <span>{answer.author.username}</span>
        <span style={{ fontFamily: 'var(--font-mono)' }}>{formatTime(answer.createdAt)}</span>
        {answer.isAccepted && (
          <span className="font-medium flex items-center gap-1" style={{ color: '#00FF88' }}>
            <i className="fa-solid fa-circle-check" style={{ fontSize: '20px' }}></i>
            最佳答案
          </span>
        )}
      </div>
      <div className="text-sm leading-relaxed line-clamp-3" style={{ color: '#E2E8F0' }}>{answer.content}</div>
      <div className="flex items-center gap-1 mt-2 text-xs" style={{ color: '#94A3B8' }}>
        <i className="fa-regular fa-thumbs-up" style={{ fontSize: '20px' }}></i>
        {answer.votes}
      </div>
    </div>
  )
}
