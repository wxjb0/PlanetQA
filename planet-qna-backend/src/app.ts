/**
 * @file Express 应用实例初始化
 * @description 配置全局中间件、注册路由、初始化 Express 应用
 * @create 2026-05-08
 */

import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { loggerMiddleware, errorMiddleware } from './middlewares'
import apiRoutes from './routes'

dotenv.config({ path: `.env.${process.env.NODE_ENV || 'development'}` })

const app = express()

// 全局中间件
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(loggerMiddleware)

// 健康检查接口
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 注册业务路由（/api/v1 前缀）
app.use('/api/v1', apiRoutes)

// 全局错误处理（必须放在所有路由之后）
app.use(errorMiddleware)

export default app
