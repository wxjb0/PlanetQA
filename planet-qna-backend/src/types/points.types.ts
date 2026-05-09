/**
 * @file 积分相关类型定义
 * @description 定义积分模块的请求/响应类型
 * @create 2026-05-08
 */

import { RowDataPacket } from 'mysql2'

/** 积分记录 */
export interface PointsRecord {
  id: number
  userId: number
  pointsChange: number
  reason: string
  createdAt: string
}

/** 积分排行榜项 */
export interface PointsLeaderboardItem {
  id: number
  username: string
  avatar: string | null
  points: number
}

/** 数据库积分记录行类型 */
export interface PointsRecordRow extends RowDataPacket {
  id: number
  user_id: number
  points_change: number
  reason: string
  created_at: string
}
