import { Response } from 'express'
import { AuthRequest } from '../types'
import * as questionService from '../services/question.service'
import { sendSuccess } from '../utils/response'
import { asyncHandler } from '../utils/asyncHandler'

export const createQuestion = asyncHandler(async (req: AuthRequest, res: Response) => {
  const authorId = req.user!.userId
  const questionId = await questionService.createQuestion(authorId, req.body)
  sendSuccess(res, { id: questionId }, '发布成功')
})

export const getQuestionDetail = asyncHandler(async (req: AuthRequest, res: Response) => {
  const questionId = parseInt(req.params.id as string, 10)
  const question = await questionService.getQuestionDetail(questionId)
  sendSuccess(res, question)
})

export const getQuestionList = asyncHandler(async (req: AuthRequest, res: Response) => {
  const query = (req as any).queryParsed || req.query
  const result = await questionService.getQuestionList(query as any)
  sendSuccess(res, result)
})

export const updateQuestion = asyncHandler(async (req: AuthRequest, res: Response) => {
  const questionId = parseInt(req.params.id as string, 10)
  const userId = req.user!.userId
  await questionService.updateQuestion(questionId, userId, req.body)
  sendSuccess(res, null, '更新成功')
})

export const deleteQuestion = asyncHandler(async (req: AuthRequest, res: Response) => {
  const questionId = parseInt(req.params.id as string, 10)
  const userId = req.user!.userId
  const isAdmin = req.user!.isAdmin
  await questionService.deleteQuestion(questionId, userId, isAdmin)
  sendSuccess(res, null, '删除成功')
})

export const getTags = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const tags = await questionService.getTags()
  sendSuccess(res, tags)
})
