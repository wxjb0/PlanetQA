import type { TagInfo } from './tag'

export interface QuestionListItem {
  id: number
  title: string
  tags: TagInfo[]
  author: {
    id: number
    username: string
    avatar: string | null
  }
  views: number
  answersCount: number
  votes: number
  isSolved: boolean
  createdAt: string
}

export interface QuestionDetail {
  id: number
  title: string
  content: string
  tags: TagInfo[]
  author: {
    id: number
    username: string
    avatar: string | null
  }
  views: number
  answersCount: number
  votes: number
  isSolved: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateQuestionRequest {
  title: string
  content: string
  tagIds?: number[]
}

export interface UpdateQuestionRequest {
  title?: string
  content?: string
  tagIds?: number[]
}

export interface QuestionListQuery {
  page?: number
  pageSize?: number
  sort?: 'hot' | 'newest' | 'votes' | 'views' | 'unanswered'
  keyword?: string
  tag?: string
}
