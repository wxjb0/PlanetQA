import { useState } from 'react'
import type { TagInfo, UpdateTagRequest } from '@/types'

interface TagEditFormProps {
  tag: TagInfo
  onSave: (data: UpdateTagRequest) => Promise<void>
  onCancel: () => void
}

export default function TagEditForm({ tag, onSave, onCancel }: TagEditFormProps) {
  const [name, setName] = useState(tag.name)
  const [color, setColor] = useState(tag.color)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!name.trim()) return
    setSaving(true)
    try {
      await onSave({ name, color })
      onCancel()
    } catch {
      // error handled
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center gap-2 py-2">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="px-3 py-1 text-sm outline-none"
        style={{
          background: '#161622',
          color: '#E2E8F0',
          border: '1px solid rgba(0, 240, 255, 0.3)',
          borderRadius: '4px',
          width: '128px',
        }}
        autoFocus
      />
      <input
        type="color"
        value={color}
        onChange={(e) => setColor(e.target.value)}
        className="w-8 h-8 cursor-pointer"
        style={{ background: '#161622', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}
      />
      <button onClick={handleSave} disabled={saving} className="text-xs bg-transparent border-none cursor-pointer disabled:opacity-50" style={{ color: '#00F0FF' }}>
        保存
      </button>
      <button onClick={onCancel} className="text-xs bg-transparent border-none cursor-pointer" style={{ color: '#94A3B8' }}>
        取消
      </button>
    </div>
  )
}
