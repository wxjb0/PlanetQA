/**
 * @file 问题路由
 * @description 定义问题相关接口路由
 * @create 2026-05-08
 */

import { Router } from 'express'
import * as questionController from '../controllers/question.controller'
import { authMiddleware } from '../middlewares/auth.middleware'
import { validate } from '../middlewares/validate.middleware'
import { createQuestionSchema, updateQuestionSchema, questionListQuerySchema } from '../validations/question.validation'

const router = Router()

// POST /api/v1/questions - 创建问题（需登录）
router.post('/', authMiddleware, validate(createQuestionSchema), questionController.createQuestion)

// GET /api/v1/questions - 获取问题列表（公开）
router.get('/', validate(questionListQuerySchema, 'query'), questionController.getQuestionList)

// GET /api/v1/questions/tags - 获取所有标签（公开）
router.get('/tags', questionController.getTags)

// GET /api/v1/questions/:id - 获取问题详情（公开）
router.get('/:id', questionController.getQuestionDetail)

// PUT /api/v1/questions/:id - 更新问题（需登录）
router.put('/:id', authMiddleware, validate(updateQuestionSchema), questionController.updateQuestion)

// DELETE /api/v1/questions/:id - 删除问题（需登录）
router.delete('/:id', authMiddleware, questionController.deleteQuestion)

export default router
