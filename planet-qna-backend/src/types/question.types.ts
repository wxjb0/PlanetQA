/**
 * @file 问题相关类型定义
 * @description 定义问题模块的请求/响应类型
 * @create 2026-05-08
 */

import { RowDataPacket } from 'mysql2'
import { PaginationQuery } from '../types'
import { TagInfo } from './tag.types'

/** 创建问题请求 */
export interface CreateQuestionRequest {
  title: string
  content: string
  tagIds?: number[]
}

/** 更新问题请求 */
export interface UpdateQuestionRequest {
  title?: string
  content?: string
  tagIds?: number[]
}

/** 问题列表查询参数 */
export interface QuestionListQuery extends PaginationQuery {
  sort?: 'hot' | 'newest' | 'votes' | 'views' | 'unanswered'
  keyword?: string
  tag?: string
}

/** 问题详情 */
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

/** 问题列表项（不含 content 正文） */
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

/** 数据库问题行类型 */
export interface QuestionRow extends RowDataPacket {
  id: number
  title: string
  content: string
  author_id: number
  views: number
  answers_count: number
  votes: number
  is_solved: number
  created_at: string
  updated_at: string
}
