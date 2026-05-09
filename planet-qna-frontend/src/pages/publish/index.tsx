import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTagStore } from '@/store/tagStore'
import { createQuestion } from '@/api/question'
import { createQuestionSchema, type CreateQuestionFormData } from '@/validations/question.schema'

export default function PublishPage() {
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { tags, fetchTags } = useTagStore()
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors } } = useForm<CreateQuestionFormData>({
    resolver: zodResolver(createQuestionSchema),
  })

  useEffect(() => {
    fetchTags()
  }, [])

  const toggleTag = (id: number) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    )
  }

  const onSubmit = async (data: CreateQuestionFormData) => {
    setError('')
    setLoading(true)
    try {
      const res = await createQuestion({ ...data, tagIds: selectedTagIds })
      navigate(`/question/${res.data.data.id}`, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : '发布失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-semibold mb-6" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)', letterSpacing: '0.05em' }}>发布问题</h1>

      {error && (
        <div className="text-sm px-4 py-2 mb-4" style={{ background: 'rgba(255, 51, 102, 0.1)', color: '#FF3366', borderRadius: '4px', border: '1px solid rgba(255, 51, 102, 0.2)' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#94A3B8' }}>标题</label>
          <input
            type="text"
            {...register('title')}
            placeholder="请输入问题标题（至少 5 个字符）"
            className="w-full px-4 py-2.5 text-sm outline-none transition-all"
            style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.5)'; e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 240, 255, 0.15)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.15)'; e.currentTarget.style.boxShadow = 'none' }}
          />
          {errors.title && <p className="text-xs mt-1" style={{ color: '#FF3366' }}>{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#94A3B8' }}>内容</label>
          <textarea
            {...register('content')}
            placeholder="请详细描述你的问题（至少 20 个字符）"
            rows={10}
            className="w-full px-4 py-2.5 text-sm outline-none transition-all resize-y"
            style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}
            onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.5)'; e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 240, 255, 0.15)' }}
            onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.15)'; e.currentTarget.style.boxShadow = 'none' }}
          />
          {errors.content && <p className="text-xs mt-1" style={{ color: '#FF3366' }}>{errors.content.message}</p>}
        </div>

        <div>
          <label className="block text-xs mb-1.5" style={{ color: '#94A3B8' }}>标签</label>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => toggleTag(tag.id)}
                className="px-2.5 py-1 text-xs cursor-pointer transition-all"
                style={{
                  backgroundColor: selectedTagIds.includes(tag.id) ? `${tag.color}30` : `${tag.color}12`,
                  color: tag.color,
                  border: selectedTagIds.includes(tag.id) ? `1px solid ${tag.color}60` : `1px solid ${tag.color}20`,
                  borderRadius: '4px',
                  boxShadow: selectedTagIds.includes(tag.id) ? `0 0 10px ${tag.color}30` : 'none',
                }}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="self-end flex items-center gap-1.5 px-6 py-2.5 text-sm font-medium border-none cursor-pointer transition-all disabled:opacity-50"
          style={{
            background: 'linear-gradient(135deg, #00F0FF, #00C4D4)',
            color: '#0A0A0F',
            borderRadius: '4px',
            fontWeight: 600,
            boxShadow: '0 0 20px rgba(0, 240, 255, 0.3)',
          }}
        >
          <i className="fa-solid fa-paper-plane" style={{ fontSize: '20px' }}></i>
          {loading ? '发布中...' : '发布'}
        </button>
      </form>
    </div>
  )
}
