/**
 * @file 投票路由
 * @description 定义投票相关接口路由
 * @create 2026-05-08
 */

import { Router } from 'express'
import * as voteController from '../controllers/vote.controller'
import { authMiddleware } from '../middlewares/auth.middleware'

const router = Router()

// POST /api/v1/questions/:questionId/vote - 问题点赞/取消点赞（需登录）
router.post('/questions/:questionId/vote', authMiddleware, voteController.toggleQuestionVote)

// POST /api/v1/answers/:answerId/vote - 回答点赞/取消点赞（需登录）
router.post('/answers/:answerId/vote', authMiddleware, voteController.toggleAnswerVote)

export default router
