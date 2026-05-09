/**
 * @file 积分路由
 * @description 定义积分相关接口路由
 * @create 2026-05-08
 */

import { Router } from 'express'
import * as pointsController from '../controllers/points.controller'
import { authMiddleware } from '../middlewares/auth.middleware'

const router = Router()

// GET /api/v1/points/leaderboard - 积分排行榜（公开）
router.get('/leaderboard', pointsController.getLeaderboard)

// GET /api/v1/points/records - 我的积分记录（需登录）
router.get('/records', authMiddleware, pointsController.getMyRecords)

export default router
