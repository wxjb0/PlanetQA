/**
 * @file 鉴权中间件
 * @description 校验请求头中的 JWT token，有效则解析用户信息挂载到 req.user，无效则返回 401
 * @create 2026-05-08
 */

import { Response, NextFunction } from 'express'
import { AuthRequest, JwtPayload } from '../types'
import { verifyToken } from '../utils/jwt'
import { sendError } from '../utils/response'
import { ErrorCode } from '../utils/errors'

/**
 * 鉴权中间件 - 校验 JWT token
 * 从 Authorization 请求头中提取 token，校验有效性后解析用户信息
 */
export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendError(res, ErrorCode.UNAUTHORIZED, '未登录，请先登录')
    return
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = verifyToken(token) as JwtPayload
    req.user = decoded
    next()
  } catch {
    sendError(res, ErrorCode.UNAUTHORIZED, '登录已过期，请重新登录')
  }
}

/**
 * 管理员鉴权中间件 - 校验用户是否为管理员
 * 必须在 authMiddleware 之后使用
 */
export const adminMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user || !req.user.isAdmin) {
    sendError(res, ErrorCode.FORBIDDEN, '无管理员权限')
    return
  }
  next()
}
