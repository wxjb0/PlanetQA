import { Response } from 'express'
import { AuthRequest } from '../types'
import * as pointsService from '../services/points.service'
import { sendSuccess } from '../utils/response'
import { asyncHandler } from '../utils/asyncHandler'

export const getLeaderboard = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const leaderboard = await pointsService.getLeaderboard(10)
  sendSuccess(res, leaderboard)
})

export const getMyRecords = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId
  const page = parseInt((req.query?.page as string) || '1', 10)
  const pageSize = parseInt((req.query?.pageSize as string) || '10', 10)
  const result = await pointsService.getPointsRecords(userId, page, pageSize)
  sendSuccess(res, result)
})
