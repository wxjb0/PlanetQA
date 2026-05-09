/**
 * @file JWT 工具函数
 * @description 封装 JWT 生成与校验方法
 * @create 2026-05-08
 */

import jwt from 'jsonwebtoken'
import jwtConfig from '../config/jwt'
import { JwtPayload } from '../types'

/**
 * 生成 JWT Token
 * @param payload - JWT 载荷数据（仅存 userId 和 isAdmin）
 * @returns 签名后的 token 字符串
 */
export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: 7 * 24 * 60 * 60, // 7天，单位秒
  })
}

/**
 * 校验并解析 JWT Token
 * @param token - 待校验的 token 字符串
 * @returns 解析后的 JWT 载荷数据
 * @throws jwt.JsonWebTokenError - token 无效或过期时抛出
 */
export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, jwtConfig.secret) as JwtPayload
}
