import { Response } from 'express'
import { AuthRequest } from '../types'
import * as tagService from '../services/tag.service'
import { sendSuccess } from '../utils/response'
import { asyncHandler } from '../utils/asyncHandler'

export const getAllTags = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const tags = await tagService.getAllTags()
  sendSuccess(res, tags)
})

export const createTag = asyncHandler(async (req: AuthRequest, res: Response) => {
  const tagId = await tagService.createTag(req.body)
  sendSuccess(res, { id: tagId }, '创建成功')
})

export const updateTag = asyncHandler(async (req: AuthRequest, res: Response) => {
  const tagId = parseInt(req.params.id as string, 10)
  await tagService.updateTag(tagId, req.body)
  sendSuccess(res, null, '更新成功')
})

export const deleteTag = asyncHandler(async (req: AuthRequest, res: Response) => {
  const tagId = parseInt(req.params.id as string, 10)
  await tagService.deleteTag(tagId)
  sendSuccess(res, null, '删除成功')
})
