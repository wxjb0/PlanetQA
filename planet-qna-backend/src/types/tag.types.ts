/**
 * @file 标签相关类型定义
 * @description 定义标签模块的请求/响应类型
 * @create 2026-05-08
 */

import { RowDataPacket } from 'mysql2'

/** 标签信息 */
export interface TagInfo {
  id: number
  name: string
  color: string
}

/** 创建标签请求（管理员） */
export interface CreateTagRequest {
  name: string
  color?: string
}

/** 更新标签请求（管理员） */
export interface UpdateTagRequest {
  name?: string
  color?: string
}

/** 数据库标签行类型 */
export interface TagRow extends RowDataPacket {
  id: number
  name: string
  color: string
  created_at: string
}
