/**
 * @file 标签服务层
 * @description 处理标签的查询、新增、编辑、删除等业务逻辑
 * @create 2026-05-08
 */

import * as tagDao from '../daos/tag.dao'
import { CreateTagRequest, UpdateTagRequest, TagInfo } from '../types/tag.types'
import { BusinessError, ErrorCode } from '../utils/errors'

/**
 * 获取所有标签
 */
export const getAllTags = async (): Promise<TagInfo[]> => {
  const tags = await tagDao.findAll()
  return tags.map(toTagInfo)
}

/**
 * 创建标签（管理员）
 */
export const createTag = async (data: CreateTagRequest): Promise<number> => {
  // 检查标签名是否已存在
  const existing = await tagDao.findByName(data.name)
  if (existing) {
    throw new BusinessError(ErrorCode.PARAM_ERROR, '标签名已存在')
  }

  return tagDao.create({
    name: data.name,
    color: data.color || '#007AFF',
  })
}

/**
 * 更新标签（管理员）
 */
export const updateTag = async (id: number, data: UpdateTagRequest): Promise<void> => {
  const tag = await tagDao.findById(id)
  if (!tag) {
    throw new BusinessError(ErrorCode.TAG_NOT_FOUND, '标签不存在')
  }

  // 如果修改名称，检查是否与其他标签冲突
  if (data.name && data.name !== tag.name) {
    const existing = await tagDao.findByName(data.name)
    if (existing) {
      throw new BusinessError(ErrorCode.PARAM_ERROR, '标签名已存在')
    }
  }

  await tagDao.updateById(id, data)
}

/**
 * 删除标签（管理员）
 * 若标签已被问题使用，则禁止删除
 */
export const deleteTag = async (id: number): Promise<void> => {
  const tag = await tagDao.findById(id)
  if (!tag) {
    throw new BusinessError(ErrorCode.TAG_NOT_FOUND, '标签不存在')
  }

  // 检查是否被使用
  const usageCount = await tagDao.countUsage(id)
  if (usageCount > 0) {
    throw new BusinessError(ErrorCode.TAG_IN_USE, '标签已被使用，无法删除')
  }

  await tagDao.deleteById(id)
}

/**
 * 批量获取标签信息
 */
export const getTagsByIds = async (ids: number[]): Promise<TagInfo[]> => {
  const tags = await tagDao.findByIds(ids)
  return tags.map(toTagInfo)
}

const toTagInfo = (row: { id: number; name: string; color: string }): TagInfo => ({
  id: row.id,
  name: row.name,
  color: row.color,
})
