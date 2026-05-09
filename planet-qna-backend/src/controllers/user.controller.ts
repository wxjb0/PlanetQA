import { Response } from 'express'
import { AuthRequest } from '../types'
import * as userService from '../services/user.service'
import * as questionService from '../services/question.service'
import * as answerService from '../services/answer.service'
import { sendSuccess } from '../utils/response'
import { asyncHandler } from '../utils/asyncHandler'

export const register = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await userService.register(req.body)
  sendSuccess(res, result, '注册成功')
})

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await userService.login(req.body)
  sendSuccess(res, result, '登录成功')
})

export const getCurrentUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId
  const user = await userService.getUserInfo(userId)
  sendSuccess(res, user)
})

export const getUserById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = parseInt(req.params.id as string, 10)
  const user = await userService.getUserInfo(userId)
  sendSuccess(res, user)
})

export const updateCurrentUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId
  const user = await userService.updateUserInfo(userId, req.body)
  sendSuccess(res, user, '更新成功')
})

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId
  await userService.changePassword(userId, req.body)
  sendSuccess(res, null, '密码修改成功')
})

export const uploadAvatar = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId
  const file = req.file as Express.Multer.File | undefined
  if (!file) {
    const { sendError } = require('../utils/response')
    const { ErrorCode } = require('../utils/errors')
    sendError(res, ErrorCode.PARAM_ERROR, '请选择要上传的头像')
    return
  }
  const avatarUrl = `/uploads/${file.filename}`
  const user = await userService.updateUserInfo(userId, { avatar: avatarUrl })
  sendSuccess(res, user, '头像更新成功')
})

export const getMyQuestions = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId
  const page = parseInt((req.query.page as string) || '1', 10)
  const pageSize = parseInt((req.query.pageSize as string) || '10', 10)
  const result = await questionService.getMyQuestions(userId, page, pageSize)
  sendSuccess(res, result)
})

export const getMyAnswers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId
  const page = parseInt((req.query.page as string) || '1', 10)
  const pageSize = parseInt((req.query.pageSize as string) || '10', 10)
  const result = await answerService.getMyAnswers(userId, page, pageSize)
  sendSuccess(res, result)
})
