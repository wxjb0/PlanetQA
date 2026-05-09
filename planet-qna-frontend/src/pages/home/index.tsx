import { useEffect, useState } from 'react'
import { useQuestionStore } from '@/store/questionStore'
import { useTagStore } from '@/store/tagStore'
import { getLeaderboard } from '@/api/points'
import QuestionCard from '@/components/business/QuestionCard'
import type { PointsLeaderboardItem } from '@/types'

const sortOptions = [
  { value: 'hot', label: '热门' },
  { value: 'newest', label: '最新' },
  { value: 'votes', label: '最多投票' },
  { value: 'views', label: '最多浏览' },
  { value: 'unanswered', label: '待回答' },
] as const

export default function HomePage() {
  const { list, total, page, pageSize, loading, query, setQuery, fetchList } = useQuestionStore()
  const { tags, fetchTags } = useTagStore()
  const [leaderboard, setLeaderboard] = useState<PointsLeaderboardItem[]>([])

  useEffect(() => {
    fetchList()
  }, [query])

  useEffect(() => {
    fetchTags()
    getLeaderboard().then((res) => setLeaderboard(res.data.data)).catch(() => {})
  }, [])

  return (
    <div className="flex gap-6">
      {/* Left sidebar - Tags */}
      <aside className="w-60 shrink-0 hidden md:block">
        <div className="p-4 sticky top-20 neon-glow" style={{ background: '#12121A', borderRadius: '6px' }}>
          <h3 className="font-medium text-sm mb-3 flex items-center gap-1.5" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>
            <i className="fa-regular fa-tags" style={{ color: '#00F0FF', fontSize: '20px' }}></i>
            标签
          </h3>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => setQuery({ tag: tag.name, page: 1 })}
                className="px-2.5 py-1 text-xs transition-all cursor-pointer"
                style={{
                  backgroundColor: query.tag === tag.name ? `${tag.color}30` : `${tag.color}12`,
                  color: tag.color,
                  border: query.tag === tag.name ? `1px solid ${tag.color}60` : `1px solid ${tag.color}20`,
                  borderRadius: '4px',
                  boxShadow: query.tag === tag.name ? `0 0 10px ${tag.color}30` : 'none',
                }}
              >
                {tag.name}
              </button>
            ))}
          </div>
          {query.tag && (
            <button
              onClick={() => setQuery({ tag: undefined, page: 1 })}
              className="mt-3 w-full text-xs py-1.5 cursor-pointer transition-colors"
              style={{ color: '#94A3B8', background: 'transparent', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}
            >
              清除筛选
            </button>
          )}
        </div>
      </aside>

      {/* Center content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2">
            {sortOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setQuery({ sort: opt.value, page: 1 })}
                className="px-3 py-1.5 text-sm transition-all cursor-pointer"
                style={{
                  background: query.sort === opt.value ? 'linear-gradient(135deg, #00F0FF, #00C4D4)' : '#161622',
                  color: query.sort === opt.value ? '#0A0A0F' : '#94A3B8',
                  border: query.sort === opt.value ? 'none' : '1px solid rgba(0, 240, 255, 0.1)',
                  borderRadius: '4px',
                  fontWeight: query.sort === opt.value ? 600 : 400,
                  boxShadow: query.sort === opt.value ? '0 0 15px rgba(0, 240, 255, 0.3)' : 'none',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {query.keyword && (
          <div className="flex items-center gap-2 mb-3 text-sm" style={{ color: '#94A3B8' }}>
            <span>搜索: <span className="font-medium" style={{ color: '#00F0FF' }}>{query.keyword}</span></span>
            <button
              onClick={() => setQuery({ keyword: undefined, page: 1 })}
              className="w-5 h-5 flex items-center justify-center border-none cursor-pointer transition-colors"
              style={{ background: 'rgba(0, 240, 255, 0.1)', borderRadius: '4px', color: '#94A3B8' }}
            >
              <i className="fa-solid fa-xmark" style={{ fontSize: '20px' }}></i>
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {loading ? (
            <div className="text-center py-12" style={{ color: '#94A3B8' }}>加载中...</div>
          ) : list.length === 0 ? (
            <div className="text-center py-12" style={{ color: '#94A3B8' }}>暂无问题</div>
          ) : (
            list.map((q) => <QuestionCard key={q.id} question={q} />)
          )}
        </div>

        {total > pageSize && (
          <div className="flex justify-center gap-2 mt-6">
            <button
              disabled={page <= 1}
              onClick={() => setQuery({ page: page - 1 })}
              className="px-3 py-1.5 text-sm disabled:opacity-40 cursor-pointer transition-all"
              style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}
            >
              上一页
            </button>
            <span className="px-3 py-1.5 text-sm" style={{ color: '#94A3B8', fontFamily: 'var(--font-mono)' }}>
              {page} / {Math.ceil(total / pageSize)}
            </span>
            <button
              disabled={page >= Math.ceil(total / pageSize)}
              onClick={() => setQuery({ page: page + 1 })}
              className="px-3 py-1.5 text-sm disabled:opacity-40 cursor-pointer transition-all"
              style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}
            >
              下一页
            </button>
          </div>
        )}
      </div>

      {/* Right sidebar - Leaderboard */}
      <aside className="w-64 shrink-0 hidden lg:block">
        <div className="p-4 sticky top-20 neon-glow" style={{ background: '#12121A', borderRadius: '6px' }}>
          <h3 className="font-medium text-sm mb-3 flex items-center gap-1.5" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>
            <i className="fa-solid fa-trophy" style={{ color: '#FFD600', fontSize: '20px' }}></i>
            积分排行
          </h3>
          {leaderboard.length === 0 ? (
            <div className="text-xs text-center py-4" style={{ color: '#94A3B8' }}>暂无数据</div>
          ) : (
            <div className="flex flex-col gap-2">
              {leaderboard.map((item, i) => (
                <div key={item.id} className="flex items-center gap-2 py-1.5">
                  <span className="w-5 h-5 flex items-center justify-center text-[10px] font-medium shrink-0"
                    style={{
                      background: i === 0 ? 'rgba(255, 214, 0, 0.15)' : i === 1 ? 'rgba(148, 163, 184, 0.15)' : i === 2 ? 'rgba(255, 214, 0, 0.08)' : 'rgba(30, 41, 59, 0.5)',
                      color: i === 0 ? '#FFD600' : i === 1 ? '#94A3B8' : i === 2 ? '#FFD600' : '#94A3B8',
                      borderRadius: '4px',
                    }}>
                    {i + 1}
                  </span>
                  <span className="text-xs flex-1 truncate" style={{ color: '#E2E8F0' }}>{item.username}</span>
                  <span className="text-xs font-medium" style={{ color: '#00F0FF', fontFamily: 'var(--font-mono)' }}>{item.points}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
