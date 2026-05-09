/**
 * @file 回答相关类型定义
 * @description 定义回答模块的请求/响应类型
 * @create 2026-05-08
 */

import { RowDataPacket } from 'mysql2'

/** 创建回答请求 */
export interface CreateAnswerRequest {
  content: string
}

/** 回答列表项 */
export interface AnswerListItem {
  id: number
  content: string
  author: {
    id: number
    username: string
    avatar: string | null
  }
  votes: number
  isAccepted: boolean
  createdAt: string
}

/** 数据库回答行类型 */
export interface AnswerRow extends RowDataPacket {
  id: number
  content: string
  question_id: number
  author_id: number
  votes: number
  is_accepted: number
  created_at: string
  updated_at: string
}
