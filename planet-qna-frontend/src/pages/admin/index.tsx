import { useEffect, useState } from 'react'
import { useUserStore } from '@/store/userStore'
import { getTags, createTag, updateTag, deleteTag } from '@/api/tag'
import { getLeaderboard } from '@/api/points'
import type { TagInfo, PointsLeaderboardItem } from '@/types'
import TagEditForm from '@/components/ui/TagEditForm'

export default function AdminPage() {
  const { user } = useUserStore()
  const [tags, setTags] = useState<TagInfo[]>([])
  const [leaderboard, setLeaderboard] = useState<PointsLeaderboardItem[]>([])
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState('#00F0FF')
  const [activeTab, setActiveTab] = useState<'tags' | 'leaderboard'>('tags')
  const [editingTagId, setEditingTagId] = useState<number | null>(null)

  const fetchTags = async () => { const res = await getTags(); setTags(res.data.data) }
  const fetchLeaderboard = async () => { const res = await getLeaderboard(); setLeaderboard(res.data.data) }

  useEffect(() => { if (user?.isAdmin) { fetchTags(); fetchLeaderboard() } }, [user])

  if (!user?.isAdmin) {
    return (
      <div className="text-center py-12" style={{ color: '#94A3B8' }}>
        <i className="fa-solid fa-gear mb-3 block" style={{ fontSize: '48px', opacity: 0.3 }}></i>
        <p>无权限访问</p>
      </div>
    )
  }

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault(); if (!newTagName.trim()) return
    try { await createTag({ name: newTagName, color: newTagColor }); setNewTagName(''); fetchTags() } catch {}
  }
  const handleDeleteTag = async (id: number) => { if (!confirm('确定删除此标签？')) return; try { await deleteTag(id); fetchTags() } catch {} }
  const handleUpdateTag = async (id: number, data: { name?: string; color?: string }) => { await updateTag(id, data); fetchTags() }

  const inputStyle = { background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex gap-3 mb-6">
        {[
          { key: 'tags' as const, label: '标签管理', icon: 'fa-regular fa-tags' },
          { key: 'leaderboard' as const, label: '排行榜', icon: 'fa-solid fa-trophy' },
        ].map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} className="flex items-center gap-1.5 px-4 py-2 text-sm cursor-pointer transition-all"
            style={{
              background: activeTab === tab.key ? 'linear-gradient(135deg, #00F0FF, #00C4D4)' : '#161622',
              color: activeTab === tab.key ? '#0A0A0F' : '#94A3B8',
              border: activeTab === tab.key ? 'none' : '1px solid rgba(0, 240, 255, 0.1)',
              borderRadius: '4px',
              fontWeight: activeTab === tab.key ? 600 : 400,
              boxShadow: activeTab === tab.key ? '0 0 15px rgba(0, 240, 255, 0.3)' : 'none',
            }}>
            <i className={tab.icon} style={{ fontSize: '20px' }}></i>{tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'tags' && (
        <div className="p-6 neon-glow" style={{ background: '#12121A', borderRadius: '6px' }}>
          <h2 className="font-medium mb-4" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>标签管理</h2>
          <form onSubmit={handleCreateTag} className="flex gap-2 mb-4">
            <input type="text" value={newTagName} onChange={(e) => setNewTagName(e.target.value)} placeholder="标签名称"
              className="flex-1 px-4 py-2 text-sm outline-none" style={inputStyle} />
            <input type="color" value={newTagColor} onChange={(e) => setNewTagColor(e.target.value)}
              className="w-10 h-10 cursor-pointer" style={{ background: '#161622', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }} />
            <button type="submit" className="px-4 py-2 text-sm cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #00F0FF, #00C4D4)', color: '#0A0A0F', border: 'none', borderRadius: '4px', fontWeight: 600 }}>添加</button>
          </form>
          <div className="flex flex-col gap-2">
            {tags.map((tag) => (
              <div key={tag.id} className="py-2" style={{ borderBottom: '1px solid rgba(0, 240, 255, 0.08)' }}>
                {editingTagId === tag.id ? (
                  <TagEditForm tag={tag} onSave={(data) => handleUpdateTag(tag.id, data)} onCancel={() => setEditingTagId(null)} />
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm" style={{ color: '#E2E8F0' }}>
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: tag.color }}></span>
                      {tag.name}
                    </span>
                    <div className="flex gap-3">
                      <button onClick={() => setEditingTagId(tag.id)} className="text-xs bg-transparent border-none cursor-pointer hover:underline" style={{ color: '#00F0FF' }}>编辑</button>
                      <button onClick={() => handleDeleteTag(tag.id)} className="text-xs bg-transparent border-none cursor-pointer hover:underline" style={{ color: '#FF3366' }}>删除</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'leaderboard' && (
        <div className="p-6 neon-glow" style={{ background: '#12121A', borderRadius: '6px' }}>
          <h2 className="font-medium mb-4" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>积分排行榜</h2>
          {leaderboard.length === 0 ? (
            <div className="text-sm text-center py-6" style={{ color: '#94A3B8' }}>暂无数据</div>
          ) : (
            <div className="flex flex-col gap-2">
              {leaderboard.map((item, i) => (
                <div key={item.id} className="flex items-center gap-3 py-2" style={{ borderBottom: '1px solid rgba(0, 240, 255, 0.08)' }}>
                  <span className="w-6 h-6 flex items-center justify-center text-xs font-medium"
                    style={{
                      background: i === 0 ? 'rgba(255, 214, 0, 0.15)' : i === 1 ? 'rgba(148, 163, 184, 0.15)' : i === 2 ? 'rgba(255, 214, 0, 0.08)' : 'rgba(30, 41, 59, 0.5)',
                      color: i === 0 ? '#FFD600' : i === 1 ? '#94A3B8' : i === 2 ? '#FFD600' : '#94A3B8',
                      borderRadius: '4px',
                    }}>{i + 1}</span>
                  <span className="text-sm flex-1" style={{ color: '#E2E8F0' }}>{item.username}</span>
                  <span className="text-sm font-medium" style={{ color: '#00F0FF', fontFamily: 'var(--font-mono)' }}>{item.points} 分</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
