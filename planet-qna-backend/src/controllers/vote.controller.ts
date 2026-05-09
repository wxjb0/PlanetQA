import { Response } from 'express'
import { AuthRequest } from '../types'
import * as voteService from '../services/vote.service'
import { sendSuccess } from '../utils/response'
import { asyncHandler } from '../utils/asyncHandler'

export const toggleQuestionVote = asyncHandler(async (req: AuthRequest, res: Response) => {
  const targetId = parseInt(req.params.questionId as string, 10)
  const userId = req.user!.userId
  const result = await voteService.toggleVote(userId, 'question', targetId)
  sendSuccess(res, result)
})

export const toggleAnswerVote = asyncHandler(async (req: AuthRequest, res: Response) => {
  const targetId = parseInt(req.params.answerId as string, 10)
  const userId = req.user!.userId
  const result = await voteService.toggleVote(userId, 'answer', targetId)
  sendSuccess(res, result)
})
