/**
 * @file 积分记录数据访问层
 * @description 封装积分记录表的所有数据库操作
 * @create 2026-05-08
 */

import pool from '../config/database'
import { PointsRecordRow } from '../types/points.types'

/**
 * 创建积分记录
 * @param data - 积分记录数据
 */
export const create = async (data: { userId: number; pointsChange: number; reason: string }): Promise<number> => {
  const [result] = await pool.execute(
    'INSERT INTO points_records (user_id, points_change, reason) VALUES (?, ?, ?)',
    [data.userId, data.pointsChange, data.reason]
  )
  return (result as any).insertId
}

/**
 * 查询用户积分记录（分页）
 * @param userId - 用户 ID
 * @param page - 页码
 * @param pageSize - 每页数量
 * @returns 积分记录列表
 */
export const findByUserId = async (userId: number, page: number, pageSize: number): Promise<PointsRecordRow[]> => {
  const offset = (page - 1) * pageSize
  const [rows] = await pool.execute<PointsRecordRow[]>(
    'SELECT * FROM points_records WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [userId, String(pageSize), String(offset)]
  )
  return rows
}

/**
 * 统计用户积分记录数
 * @param userId - 用户 ID
 * @returns 记录数
 */
export const countByUserId = async (userId: number): Promise<number> => {
  const [rows] = await pool.execute<any[]>(
    'SELECT COUNT(*) as total FROM points_records WHERE user_id = ?',
    [userId]
  )
  return rows[0].total
}

/**
 * 查询积分排行榜 Top N
 * @param limit - 返回数量
 * @returns 排行榜数据
 */
export const findLeaderboard = async (limit: number): Promise<{ id: number; username: string; avatar: string | null; points: number }[]> => {
  const [rows] = await pool.execute<any[]>(
    'SELECT id, username, avatar, points FROM users ORDER BY points DESC LIMIT ?',
    [String(limit)]
  )
  return rows
}
