/**
 * @file 回答服务层
 * @description 处理回答发布、列表、采纳、删除等业务逻辑
 * @create 2026-05-08
 */

import * as answerDao from '../daos/answer.dao'
import * as questionDao from '../daos/question.dao'
import * as userDao from '../daos/user.dao'
import * as pointsService from './points.service'
import { CreateAnswerRequest, AnswerListItem } from '../types/answer.types'
import { PaginatedData } from '../types'
import { BusinessError, ErrorCode } from '../utils/errors'
import { executeTransaction } from '../utils/transaction'

/**
 * 创建回答
 * 事务内：插入回答 + 更新回答数 + 发放积分
 */
export const createAnswer = async (questionId: number, authorId: number, data: CreateAnswerRequest): Promise<number> => {
  const question = await questionDao.findById(questionId)
  if (!question) {
    throw new BusinessError(ErrorCode.QUESTION_NOT_FOUND, '问题不存在')
  }

  const answerId = await executeTransaction(async (connection) => {
    // 插入回答
    const [result] = await connection.execute(
      'INSERT INTO answers (content, question_id, author_id) VALUES (?, ?, ?)',
      [data.content, questionId, authorId]
    )
    const id = (result as any).insertId

    // 更新问题的回答数
    await connection.execute('UPDATE questions SET answers_count = answers_count + 1 WHERE id = ?', [questionId])

    // 更新用户积分
    await connection.execute('UPDATE users SET points = points + ? WHERE id = ?', [10, authorId])
    await connection.execute(
      'INSERT INTO points_records (user_id, points_change, reason) VALUES (?, ?, ?)',
      [authorId, 10, '发布回答']
    )

    return id
  })

  return answerId
}

/**
 * 获取回答列表
 */
export const getAnswerList = async (questionId: number, page: number, pageSize: number): Promise<PaginatedData<AnswerListItem>> => {
  const total = await answerDao.countByQuestionId(questionId)
  const answers = await answerDao.findByQuestionId(questionId, page, pageSize)

  const authorIds = [...new Set(answers.map((a) => a.author_id))]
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

  const list: AnswerListItem[] = answers.map((a) => ({
    id: a.id,
    content: a.content,
    author: authorMap.get(a.author_id) || { id: a.author_id, username: '未知用户', avatar: null },
    votes: a.votes,
    isAccepted: a.is_accepted === 1,
    createdAt: a.created_at,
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
 * 采纳最佳答案
 * 事务内：更新采纳状态 + 更新问题状态 + 发放积分（+50）
 */
export const acceptAnswer = async (answerId: number, userId: number): Promise<void> => {
  const answer = await answerDao.findById(answerId)
  if (!answer) {
    throw new BusinessError(ErrorCode.ANSWER_NOT_FOUND, '回答不存在')
  }

  const question = await questionDao.findById(answer.question_id)
  if (!question) {
    throw new BusinessError(ErrorCode.QUESTION_NOT_FOUND, '问题不存在')
  }

  if (question.author_id !== userId) {
    throw new BusinessError(ErrorCode.ANSWER_ONLY_OWNER_ACCEPT, '只有提问者可采纳最佳答案')
  }

  await executeTransaction(async (connection) => {
    // 如果已有采纳答案，先取消
    const acceptedAnswer = await answerDao.findAcceptedByQuestionId(answer.question_id)
    if (acceptedAnswer && acceptedAnswer.id !== answerId) {
      await connection.execute('UPDATE answers SET is_accepted = 0 WHERE id = ?', [acceptedAnswer.id])
      // 扣除原采纳者的积分
      await connection.execute('UPDATE users SET points = points - ? WHERE id = ?', [50, acceptedAnswer.author_id])
      await connection.execute(
        'INSERT INTO points_records (user_id, points_change, reason) VALUES (?, ?, ?)',
        [acceptedAnswer.author_id, -50, '取消采纳']
      )
    }

    // 设置新回答为采纳
    await connection.execute('UPDATE answers SET is_accepted = 1 WHERE id = ?', [answerId])

    // 更新问题的 is_solved 状态
    await connection.execute('UPDATE questions SET is_solved = 1 WHERE id = ?', [answer.question_id])

    // 给回答者发放积分
    await connection.execute('UPDATE users SET points = points + ? WHERE id = ?', [50, answer.author_id])
    await connection.execute(
      'INSERT INTO points_records (user_id, points_change, reason) VALUES (?, ?, ?)',
      [answer.author_id, 50, '回答被采纳']
    )
  })
}

/**
 * 删除回答
 */
export const deleteAnswer = async (answerId: number, userId: number, isAdmin: boolean): Promise<void> => {
  const answer = await answerDao.findById(answerId)
  if (!answer) {
    throw new BusinessError(ErrorCode.ANSWER_NOT_FOUND, '回答不存在')
  }

  const question = await questionDao.findById(answer.question_id)
  if (!question) {
    throw new BusinessError(ErrorCode.QUESTION_NOT_FOUND, '问题不存在')
  }

  // 回答者本人、问题作者或管理员可删除
  if (answer.author_id !== userId && question.author_id !== userId && !isAdmin) {
    throw new BusinessError(ErrorCode.FORBIDDEN, '无权限删除该回答')
  }

  await executeTransaction(async (connection) => {
    await connection.execute('DELETE FROM answers WHERE id = ?', [answerId])
    await connection.execute('UPDATE questions SET answers_count = answers_count - 1 WHERE id = ?', [answer.question_id])

    if (answer.is_accepted === 1) {
      await connection.execute('UPDATE questions SET is_solved = 0 WHERE id = ?', [answer.question_id])
    }
  })
}

/**
 * 获取用户自己的回答列表
 */
export const getMyAnswers = async (userId: number, page: number, pageSize: number): Promise<PaginatedData<AnswerListItem>> => {
  const total = await answerDao.countByUserId(userId)
  const answers = await answerDao.findByUserId(userId, page, pageSize)

  const authorIds = [...new Set(answers.map((a) => a.author_id))]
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

  const list: AnswerListItem[] = answers.map((a) => ({
    id: a.id,
    content: a.content,
    author: authorMap.get(a.author_id) || { id: a.author_id, username: '未知用户', avatar: null },
    votes: a.votes,
    isAccepted: a.is_accepted === 1,
    createdAt: a.created_at,
  }))

  return {
    list,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}
