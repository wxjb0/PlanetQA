/**
 * @file 积分服务层
 * @description 统一管理积分变动，保证积分操作与记录的原子性
 * @create 2026-05-08
 */

import pool from '../config/database'
import { PointsRecord, PointsLeaderboardItem } from '../types/points.types'
import { PaginatedData } from '../types'

/**
 * 增加积分（事务内更新用户积分 + 写入积分记录）
 * @param userId - 用户 ID
 * @param delta - 积分变动值
 * @param reason - 变动原因
 */
export const addPoints = async (userId: number, delta: number, reason: string): Promise<void> => {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()

    // 更新用户积分
    await connection.execute('UPDATE users SET points = points + ? WHERE id = ?', [delta, userId])

    // 写入积分记录
    await connection.execute(
      'INSERT INTO points_records (user_id, points_change, reason) VALUES (?, ?, ?)',
      [userId, delta, reason]
    )

    await connection.commit()
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

/**
 * 查询用户积分记录（分页）
 */
export const getPointsRecords = async (userId: number, page: number, pageSize: number): Promise<PaginatedData<PointsRecord>> => {
  const connection = await pool.getConnection()
  try {
    // 查询总数
    const [countRows] = await connection.execute<any[]>(
      'SELECT COUNT(*) as total FROM points_records WHERE user_id = ?',
      [userId]
    )
    const total = countRows[0].total

    // 查询列表
    const offset = (page - 1) * pageSize
    const [rows] = await connection.execute<any[]>(
      'SELECT * FROM points_records WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [userId, String(pageSize), String(offset)]
    )

    const list: PointsRecord[] = rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      pointsChange: r.points_change,
      reason: r.reason,
      createdAt: r.created_at,
    }))

    return {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    }
  } finally {
    connection.release()
  }
}

/**
 * 获取积分排行榜 Top N
 */
export const getLeaderboard = async (limit: number): Promise<PointsLeaderboardItem[]> => {
  const [rows] = await pool.execute<any[]>(
    'SELECT id, username, avatar, points FROM users ORDER BY points DESC LIMIT ?',
    [String(limit)]
  )
  return rows.map((r) => ({
    id: r.id,
    username: r.username,
    avatar: r.avatar,
    points: r.points,
  }))
}
