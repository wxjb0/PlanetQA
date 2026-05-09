/**
 * @file TypeScript 类型定义
 * @description 定义项目通用类型、接口请求/响应类型
 * @create 2026-05-08
 */

import { Request } from 'express'

/** 统一成功响应格式 */
export interface SuccessResponse<T = unknown> {
  code: 0
  message: string
  data: T
}

/** 统一失败响应格式 */
export interface ErrorResponse {
  code: number
  message: string
  data: null
}

/** 统一响应类型 */
export type ApiResponse<T = unknown> = SuccessResponse<T> | ErrorResponse

/** JWT Payload 类型 */
export interface JwtPayload {
  userId: number
  isAdmin: boolean
}

/** 带用户信息的请求类型 */
export interface AuthRequest extends Request {
  user?: JwtPayload
}

/** 用户信息类型 */
export interface UserInfo {
  id: number
  username: string
  email: string
  avatar: string | null
  points: number
  isAdmin: boolean
  createdAt: string
}

/** 分页查询参数 */
export interface PaginationQuery {
  page?: number
  pageSize?: number
}

/** 分页响应数据 */
export interface PaginatedData<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// 导出各模块类型
export * from './user.types'
export * from './question.types'
export * from './answer.types'
export * from './vote.types'
export * from './tag.types'
export * from './points.types'
