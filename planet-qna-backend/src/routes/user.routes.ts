/**
 * @file 用户路由
 * @description 定义用户相关接口路由
 * @create 2026-05-08
 */

import { Router } from 'express'
import * as userController from '../controllers/user.controller'
import { authMiddleware } from '../middlewares/auth.middleware'
import { validate } from '../middlewares/validate.middleware'
import { uploadAvatar } from '../middlewares/upload.middleware'
import { registerSchema, loginSchema, updateUserSchema, changePasswordSchema } from '../validations/user.validation'

const router = Router()

// POST /api/v1/users/register - 用户注册
router.post('/register', validate(registerSchema), userController.register)

// POST /api/v1/users/login - 用户登录
router.post('/login', validate(loginSchema), userController.login)

// GET /api/v1/users/me - 获取当前用户信息（需登录）
router.get('/me', authMiddleware, userController.getCurrentUser)

// PUT /api/v1/users/me - 更新当前用户信息（需登录）
router.put('/me', authMiddleware, validate(updateUserSchema), userController.updateCurrentUser)

// PUT /api/v1/users/me/password - 修改密码（需登录）
router.put('/me/password', authMiddleware, validate(changePasswordSchema), userController.changePassword)

// POST /api/v1/users/me/avatar - 上传头像（需登录）
router.post('/me/avatar', authMiddleware, (req, res, next) => {
  uploadAvatar(req, res, (err) => {
    if (err) {
      const { sendError } = require('../utils/response')
      const { ErrorCode } = require('../utils/errors')
      sendError(res, ErrorCode.PARAM_ERROR, err.message)
      return
    }
    next()
  })
}, userController.uploadAvatar)

// GET /api/v1/users/me/questions - 获取当前用户的问题列表（需登录）
router.get('/me/questions', authMiddleware, userController.getMyQuestions)

// GET /api/v1/users/me/answers - 获取当前用户的回答列表（需登录）
router.get('/me/answers', authMiddleware, userController.getMyAnswers)

// GET /api/v1/users/:id - 获取指定用户信息（需登录）
router.get('/:id', authMiddleware, userController.getUserById)

export default router
