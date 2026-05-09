import { create } from 'zustand'
import type { QuestionListItem, QuestionListQuery } from '@/types'
import { getQuestionList } from '@/api/question'

interface QuestionState {
  list: QuestionListItem[]
  total: number
  page: number
  pageSize: number
  loading: boolean
  query: QuestionListQuery
  setQuery: (query: Partial<QuestionListQuery>) => void
  fetchList: () => Promise<void>
}

export const useQuestionStore = create<QuestionState>((set, get) => ({
  list: [],
  total: 0,
  page: 1,
  pageSize: 10,
  loading: false,
  query: { sort: 'hot', page: 1, pageSize: 10 },

  setQuery: (partial) => {
    const newQuery = { ...get().query, ...partial }
    set({ query: newQuery, page: newQuery.page || 1 })
  },

  fetchList: async () => {
    set({ loading: true })
    try {
      const res = await getQuestionList(get().query)
      const { list, total, page, pageSize } = res.data.data
      set({ list, total, page, pageSize, loading: false })
    } catch {
      set({ loading: false })
    }
  },
}))
