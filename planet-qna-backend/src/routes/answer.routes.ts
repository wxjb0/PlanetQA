/**
 * @file 回答路由
 * @description 定义回答相关接口路由（嵌套在问题路由下）
 * @create 2026-05-08
 */

import { Router } from 'express'
import * as answerController from '../controllers/answer.controller'
import { authMiddleware } from '../middlewares/auth.middleware'
import { validate } from '../middlewares/validate.middleware'
import { createAnswerSchema } from '../validations/answer.validation'

const router = Router({ mergeParams: true })

// POST /api/v1/questions/:questionId/answers - 创建回答（需登录）
router.post('/', authMiddleware, validate(createAnswerSchema), answerController.createAnswer)

// GET /api/v1/questions/:questionId/answers - 获取回答列表（公开）
router.get('/', answerController.getAnswerList)

// PUT /api/v1/questions/:questionId/answers/:id/accept - 采纳最佳答案（需登录）
router.put('/:id/accept', authMiddleware, answerController.acceptAnswer)

// DELETE /api/v1/questions/:questionId/answers/:id - 删除回答（需登录）
router.delete('/:id', authMiddleware, answerController.deleteAnswer)

export default router
