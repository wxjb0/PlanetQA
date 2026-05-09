/**
 * @file JWT 配置
 * @description 从环境变量读取 JWT 相关配置
 * @create 2026-05-08
 */

import dotenv from 'dotenv'

dotenv.config({ path: `.env.${process.env.NODE_ENV || 'development'}` })

const jwtConfig = {
  secret: process.env.JWT_SECRET || 'default_secret',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
}

export default jwtConfig
