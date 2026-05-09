import { Link } from 'react-router-dom'
import { formatTime, formatNumber } from '@/utils/format'
import type { QuestionListItem } from '@/types'

interface QuestionCardProps {
  question: QuestionListItem
}

export default function QuestionCard({ question }: QuestionCardProps) {
  return (
    <Link
      to={`/question/${question.id}`}
      className="block no-underline transition-all neon-glow"
      style={{
        background: '#12121A',
        borderRadius: '6px',
        padding: '20px',
        color: '#E2E8F0',
      }}
    >
      <h3 className="font-medium text-base mb-2 leading-snug" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)', letterSpacing: '0.02em' }}>
        {question.title}
      </h3>
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        {question.tags.map((tag) => (
          <span
            key={tag.id}
            className="px-2 py-0.5 text-xs font-medium"
            style={{ backgroundColor: `${tag.color}18`, color: tag.color, borderRadius: '4px', border: `1px solid ${tag.color}30` }}
          >
            {tag.name}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-4 text-xs" style={{ color: '#94A3B8' }}>
        <span className="flex items-center gap-1">
          <div className="w-5 h-5 flex items-center justify-center text-[10px] font-medium"
            style={{ background: 'rgba(0, 240, 255, 0.1)', color: '#00F0FF', borderRadius: '4px', border: '1px solid rgba(0, 240, 255, 0.2)' }}>
            {question.author.username[0]}
          </div>
          {question.author.username}
        </span>
        <span className="flex items-center gap-1">
          <i className="fa-regular fa-eye" style={{ fontSize: '20px' }}></i>
          {formatNumber(question.views)}
        </span>
        <span className="flex items-center gap-1">
          <i className="fa-regular fa-comment" style={{ fontSize: '20px' }}></i>
          {question.answersCount}
        </span>
        <span className="flex items-center gap-1">
          <i className="fa-regular fa-thumbs-up" style={{ fontSize: '20px' }}></i>
          {question.votes}
        </span>
        {question.isSolved && (
          <span className="font-medium flex items-center gap-1" style={{ color: '#00FF88' }}>
            <i className="fa-solid fa-circle-check" style={{ fontSize: '20px' }}></i>
            已解决
          </span>
        )}
        <span className="ml-auto" style={{ fontFamily: 'var(--font-mono)' }}>{formatTime(question.createdAt)}</span>
      </div>
    </Link>
  )
}
