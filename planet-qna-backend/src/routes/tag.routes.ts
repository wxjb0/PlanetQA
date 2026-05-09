/**
 * @file 标签路由
 * @description 定义标签相关接口路由
 * @create 2026-05-08
 */

import { Router } from 'express'
import * as tagController from '../controllers/tag.controller'
import { authMiddleware, adminMiddleware } from '../middlewares/auth.middleware'
import { validate } from '../middlewares/validate.middleware'
import { createTagSchema, updateTagSchema } from '../validations/tag.validation'

const router = Router()

// GET /api/v1/tags - 获取所有标签（公开）
router.get('/', tagController.getAllTags)

// POST /api/v1/tags - 创建标签（管理员）
router.post('/', authMiddleware, adminMiddleware, validate(createTagSchema), tagController.createTag)

// PUT /api/v1/tags/:id - 更新标签（管理员）
router.put('/:id', authMiddleware, adminMiddleware, validate(updateTagSchema), tagController.updateTag)

// DELETE /api/v1/tags/:id - 删除标签（管理员）
router.delete('/:id', authMiddleware, adminMiddleware, tagController.deleteTag)

export default router
