/**
 * @file 投票相关类型定义
 * @description 定义投票模块的类型
 * @create 2026-05-08
 */

import { RowDataPacket } from 'mysql2'

/** 投票目标类型 */
export type TargetType = 'question' | 'answer'

/** 投票结果 */
export interface VoteResult {
  voted: boolean
  votes: number
}

/** 数据库投票行类型 */
export interface VoteRow extends RowDataPacket {
  id: number
  user_id: number
  target_type: TargetType
  target_id: number
  created_at: string
}
