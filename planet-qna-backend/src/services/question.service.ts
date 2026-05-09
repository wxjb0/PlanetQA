/**
 * @file 问题服务层
 * @description 处理问题发布、详情、列表、编辑、删除等业务逻辑
 * @create 2026-05-08
 */

import * as questionDao from '../daos/question.dao'
import * as userDao from '../daos/user.dao'
import * as tagDao from '../daos/tag.dao'
import * as pointsService from './points.service'
import { CreateQuestionRequest, UpdateQuestionRequest, QuestionListQuery, QuestionDetail, QuestionListItem } from '../types/question.types'
import { PaginatedData } from '../types'
import { BusinessError, ErrorCode } from '../utils/errors'
import { executeTransaction } from '../utils/transaction'

/**
 * 创建问题
 * 使用事务：写入问题表 + 写入标签关联表 + 发放积分
 */
export const createQuestion = async (authorId: number, data: CreateQuestionRequest): Promise<number> => {
  const tagIds = data.tagIds || []

  // 校验标签是否存在
  if (tagIds.length > 0) {
    const tags = await tagDao.findByIds(tagIds)
    if (tags.length !== tagIds.length) {
      throw new BusinessError(ErrorCode.TAG_NOT_FOUND, '部分标签不存在')
    }
  }

  const questionId = await executeTransaction(async (connection) => {
    // 插入问题
    const [result] = await connection.execute(
      'INSERT INTO questions (title, content, author_id) VALUES (?, ?, ?)',
      [data.title, data.content, authorId]
    )
    const id = (result as any).insertId

    // 写入标签关联
    if (tagIds.length > 0) {
      const placeholders = tagIds.map(() => '(?, ?)').join(',')
      const values: (number | string)[] = []
      for (const tagId of tagIds) {
        values.push(id, tagId)
      }
      await connection.execute(
        `INSERT INTO question_tags (question_id, tag_id) VALUES ${placeholders}`,
        values
      )
    }

    return id
  })

  // 增加用户积分（事务外，积分服务自身有事务）
  await pointsService.addPoints(authorId, 5, '发布问题')

  return questionId
}

/**
 * 获取问题详情
 */
export const getQuestionDetail = async (questionId: number): Promise<QuestionDetail> => {
  const question = await questionDao.findById(questionId)
  if (!question) {
    throw new BusinessError(ErrorCode.QUESTION_NOT_FOUND, '问题不存在')
  }

  // 增加浏览量
  await questionDao.incrementViews(questionId)

  // 查询作者信息
  const author = await userDao.findById(question.author_id)
  if (!author) {
    throw new BusinessError(ErrorCode.USER_NOT_FOUND, '用户不存在')
  }

  // 查询标签
  const tagIds = await questionDao.findTagIds(questionId)
  const tags = await tagDao.findByIds(tagIds)

  return {
    id: question.id,
    title: question.title,
    content: question.content,
    tags: tags.map((t) => ({ id: t.id, name: t.name, color: t.color })),
    author: {
      id: author.id,
      username: author.username,
      avatar: author.avatar,
    },
    views: question.views + 1,
    answersCount: question.answers_count,
    votes: question.votes,
    isSolved: question.is_solved === 1,
    createdAt: question.created_at,
    updatedAt: question.updated_at,
  }
}

/**
 * 获取问题列表
 */
export const getQuestionList = async (query: QuestionListQuery): Promise<PaginatedData<QuestionListItem>> => {
  const page = query.page || 1
  const pageSize = query.pageSize || 10
  const sort = query.sort || 'hot'

  // 解析标签筛选：支持 tagId（数字）或 tag name（字符串）
  let tagId: number | undefined
  if (query.tag) {
    const parsed = parseInt(query.tag, 10)
    if (!isNaN(parsed)) {
      tagId = parsed
    } else {
      // 按标签名查找
      const tag = await tagDao.findByName(query.tag)
      if (tag) tagId = tag.id
    }
  }

  const total = await questionDao.count({
    keyword: query.keyword,
    tagId,
    unanswered: sort === 'unanswered',
  })

  const questions = await questionDao.findAll({
    page,
    pageSize,
    sort,
    keyword: query.keyword,
    tagId,
  })

  // 批量查询作者信息
  const authorIds = [...new Set(questions.map((q) => q.author_id))]
  const authorMap = new Map<number, { id: number; username: string; avatar: string | null }>()

  for (const id of authorIds) {
    const author = await userDao.findById(id)
    if (author) {
      authorMap.set(author.id, {
        id: author.id,
        username: author.username,
        avatar: author.avatar,
      })
    }
  }

  // 批量查询标签
  const questionIds = questions.map((q) => q.id)
  const questionTagMap = new Map<number, { id: number; name: string; color: string }[]>()

  for (const qId of questionIds) {
    const tagIds = await questionDao.findTagIds(qId)
    const tags = tagIds.length > 0 ? await tagDao.findByIds(tagIds) : []
    questionTagMap.set(qId, tags.map((t) => ({ id: t.id, name: t.name, color: t.color })))
  }

  // 组装列表数据
  const list: QuestionListItem[] = questions.map((q) => ({
    id: q.id,
    title: q.title,
    tags: questionTagMap.get(q.id) || [],
    author: authorMap.get(q.author_id) || { id: q.author_id, username: '未知用户', avatar: null },
    views: q.views,
    answersCount: q.answers_count,
    votes: q.votes,
    isSolved: q.is_solved === 1,
    createdAt: q.created_at,
  }))

  return {
    list,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

/**
 * 更新问题
 */
export const updateQuestion = async (questionId: number, userId: number, data: UpdateQuestionRequest): Promise<void> => {
  const question = await questionDao.findById(questionId)
  if (!question) {
    throw new BusinessError(ErrorCode.QUESTION_NOT_FOUND, '问题不存在')
  }

  if (question.author_id !== userId) {
    throw new BusinessError(ErrorCode.QUESTION_NO_PERMISSION, '无权限编辑该问题')
  }

  // 有回答时不可编辑
  const hasAnswers = await questionDao.hasAnswers(questionId)
  if (hasAnswers) {
    throw new BusinessError(ErrorCode.QUESTION_NO_PERMISSION, '已有回答的问题不可编辑')
  }

  // 校验标签
  const tagIds = data.tagIds || []
  if (tagIds.length > 0) {
    const tags = await tagDao.findByIds(tagIds)
    if (tags.length !== tagIds.length) {
      throw new BusinessError(ErrorCode.TAG_NOT_FOUND, '部分标签不存在')
    }
  }

  await executeTransaction(async (connection) => {
    // 更新问题基本信息
    const updateData: { title?: string; content?: string } = {}
    if (data.title !== undefined) updateData.title = data.title
    if (data.content !== undefined) updateData.content = data.content

    if (updateData.title || updateData.content) {
      const fields: string[] = []
      const values: string[] = []
      if (updateData.title) { fields.push('title = ?'); values.push(updateData.title) }
      if (updateData.content) { fields.push('content = ?'); values.push(updateData.content) }
      values.push(String(questionId))
      await connection.execute(`UPDATE questions SET ${fields.join(', ')} WHERE id = ?`, values)
    }

    // 更新标签关联
    if (data.tagIds !== undefined) {
      await connection.execute('DELETE FROM question_tags WHERE question_id = ?', [questionId])
      if (tagIds.length > 0) {
        const placeholders = tagIds.map(() => '(?, ?)').join(',')
        const values: (number | string)[] = []
        for (const tagId of tagIds) {
          values.push(questionId, tagId)
        }
        await connection.execute(
          `INSERT INTO question_tags (question_id, tag_id) VALUES ${placeholders}`,
          values
        )
      }
    }
  })
}

/**
 * 删除问题
 */
export const deleteQuestion = async (questionId: number, userId: number, isAdmin: boolean): Promise<void> => {
  const question = await questionDao.findById(questionId)
  if (!question) {
    throw new BusinessError(ErrorCode.QUESTION_NOT_FOUND, '问题不存在')
  }

  // 本人或管理员可删除
  if (question.author_id !== userId && !isAdmin) {
    throw new BusinessError(ErrorCode.QUESTION_NO_PERMISSION, '无权限删除该问题')
  }

  await questionDao.deleteById(questionId)
}

/**
 * 获取所有标签
 */
export const getTags = async () => {
  const tags = await tagDao.findAll()
  return tags.map((t) => ({ id: t.id, name: t.name, color: t.color }))
}

/**
 * 获取用户自己的问题列表
 */
export const getMyQuestions = async (userId: number, page: number, pageSize: number): Promise<PaginatedData<QuestionListItem>> => {
  const total = await questionDao.countByUserId(userId)
  const questions = await questionDao.findByUserId(userId, page, pageSize)

  const authorIds = [...new Set(questions.map((q) => q.author_id))]
  const authorMap = new Map<number, { id: number; username: string; avatar: string | null }>()

  for (const id of authorIds) {
    const author = await userDao.findById(id)
    if (author) {
      authorMap.set(author.id, {
        id: author.id,
        username: author.username,
        avatar: author.avatar,
      })
    }
  }

  const questionIds = questions.map((q) => q.id)
  const questionTagMap = new Map<number, { id: number; name: string; color: string }[]>()

  for (const qId of questionIds) {
    const tagIds = await questionDao.findTagIds(qId)
    const tags = tagIds.length > 0 ? await tagDao.findByIds(tagIds) : []
    questionTagMap.set(qId, tags.map((t) => ({ id: t.id, name: t.name, color: t.color })))
  }

  const list: QuestionListItem[] = questions.map((q) => ({
    id: q.id,
    title: q.title,
    tags: questionTagMap.get(q.id) || [],
    author: authorMap.get(q.author_id) || { id: q.author_id, username: '未知用户', avatar: null },
    views: q.views,
    answersCount: q.answers_count,
    votes: q.votes,
    isSolved: q.is_solved === 1,
    createdAt: q.created_at,
  }))

  return {
    list,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}
