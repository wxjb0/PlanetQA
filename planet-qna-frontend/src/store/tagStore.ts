import { create } from 'zustand'
import type { TagInfo } from '@/types'
import { getTags } from '@/api/tag'

interface TagState {
  tags: TagInfo[]
  loading: boolean
  fetchTags: () => Promise<void>
}

export const useTagStore = create<TagState>((set) => ({
  tags: [],
  loading: false,

  fetchTags: async () => {
    set({ loading: true })
    try {
      const res = await getTags()
      set({ tags: res.data.data, loading: false })
    } catch {
      set({ loading: false })
    }
  },
}))
