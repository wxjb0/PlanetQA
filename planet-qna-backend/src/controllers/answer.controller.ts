import { Response } from 'express'
import { AuthRequest } from '../types'
import * as answerService from '../services/answer.service'
import { sendSuccess } from '../utils/response'
import { asyncHandler } from '../utils/asyncHandler'

export const createAnswer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const questionId = parseInt(req.params.questionId as string, 10)
  const authorId = req.user!.userId
  const answerId = await answerService.createAnswer(questionId, authorId, req.body)
  sendSuccess(res, { id: answerId }, '回答成功')
})

export const getAnswerList = asyncHandler(async (req: AuthRequest, res: Response) => {
  const questionId = parseInt(req.params.questionId as string, 10)
  const page = parseInt(req.query.page as string) || 1
  const pageSize = parseInt(req.query.pageSize as string) || 10
  const result = await answerService.getAnswerList(questionId, page, pageSize)
  sendSuccess(res, result)
})

export const acceptAnswer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const answerId = parseInt(req.params.id as string, 10)
  const userId = req.user!.userId
  await answerService.acceptAnswer(answerId, userId)
  sendSuccess(res, null, '采纳成功')
})

export const deleteAnswer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const answerId = parseInt(req.params.id as string, 10)
  const userId = req.user!.userId
  const isAdmin = req.user!.isAdmin
  await answerService.deleteAnswer(answerId, userId, isAdmin)
  sendSuccess(res, null, '删除成功')
})
