/**
 * @file 用户相关类型定义
 * @description 定义用户模块的请求/响应类型
 * @create 2026-05-08
 */

import { RowDataPacket } from 'mysql2'

/** 注册请求 */
export interface RegisterRequest {
  username: string
  email: string
  password: string
}

/** 登录请求 */
export interface LoginRequest {
  email: string
  password: string
}

/** 更新用户信息请求 */
export interface UpdateUserRequest {
  avatar?: string
  username?: string
}

/** 修改密码请求 */
export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

/** 不含密码的用户信息 */
export interface UserWithoutPassword {
  id: number
  username: string
  email: string
  avatar: string | null
  isAdmin: boolean
  points: number
  createdAt: string
}

/** 数据库用户行类型（含密码） */
export interface UserRow extends RowDataPacket {
  id: number
  username: string
  email: string
  password: string
  avatar: string | null
  is_admin: number
  points: number
  last_login_date: string | null
  created_at: string
  updated_at: string
}
