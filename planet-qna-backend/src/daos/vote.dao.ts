/**
 * @file 投票数据访问层
 * @description 封装投票表的所有数据库操作
 * @create 2026-05-08
 */

import pool from '../config/database'
import { VoteRow, TargetType } from '../types/vote.types'

/**
 * 查找用户是否已投票
 * @param userId - 用户 ID
 * @param targetType - 目标类型
 * @param targetId - 目标 ID
 * @returns 投票记录或 null
 */
export const findVote = async (userId: number, targetType: TargetType, targetId: number): Promise<VoteRow | null> => {
  const [rows] = await pool.execute<VoteRow[]>(
    'SELECT * FROM votes WHERE user_id = ? AND target_type = ? AND target_id = ?',
    [userId, targetType, targetId]
  )
  return rows[0] || null
}

/**
 * 创建投票记录
 * @param userId - 用户 ID
 * @param targetType - 目标类型
 * @param targetId - 目标 ID
 */
export const createVote = async (userId: number, targetType: TargetType, targetId: number): Promise<void> => {
  await pool.execute(
    'INSERT INTO votes (user_id, target_type, target_id) VALUES (?, ?, ?)',
    [userId, targetType, targetId]
  )
}

/**
 * 删除投票记录
 * @param userId - 用户 ID
 * @param targetType - 目标类型
 * @param targetId - 目标 ID
 */
export const deleteVote = async (userId: number, targetType: TargetType, targetId: number): Promise<void> => {
  await pool.execute(
    'DELETE FROM votes WHERE user_id = ? AND target_type = ? AND target_id = ?',
    [userId, targetType, targetId]
  )
}
