/**
 * @file 问题数据访问层
 * @description 封装问题表的所有数据库操作
 * @create 2026-05-08
 */

import pool from '../config/database'
import { QuestionRow } from '../types/question.types'

/**
 * 按 ID 查询问题
 */
export const findById = async (id: number): Promise<QuestionRow | null> => {
  const [rows] = await pool.execute<QuestionRow[]>('SELECT * FROM questions WHERE id = ?', [id])
  return rows[0] || null
}

/**
 * 创建问题
 */
export const create = async (data: { title: string; content: string; authorId: number }): Promise<number> => {
  const [result] = await pool.execute(
    'INSERT INTO questions (title, content, author_id) VALUES (?, ?, ?)',
    [data.title, data.content, data.authorId]
  )
  return (result as any).insertId
}

/**
 * 更新问题
 */
export const updateById = async (id: number, data: { title?: string; content?: string }): Promise<void> => {
  const fields: string[] = []
  const values: string[] = []

  if (data.title !== undefined) {
    fields.push('title = ?')
    values.push(data.title)
  }
  if (data.content !== undefined) {
    fields.push('content = ?')
    values.push(data.content)
  }

  if (fields.length === 0) return

  values.push(String(id))
  await pool.execute(`UPDATE questions SET ${fields.join(', ')} WHERE id = ?`, values)
}

/**
 * 删除问题
 */
export const deleteById = async (id: number): Promise<void> => {
  await pool.execute('DELETE FROM questions WHERE id = ?', [id])
}

/**
 * 增加浏览量
 */
export const incrementViews = async (id: number): Promise<void> => {
  await pool.execute('UPDATE questions SET views = views + 1 WHERE id = ?', [id])
}

/**
 * 增加回答数
 */
export const incrementAnswersCount = async (id: number): Promise<void> => {
  await pool.execute('UPDATE questions SET answers_count = answers_count + 1 WHERE id = ?', [id])
}

/**
 * 减少回答数
 */
export const decrementAnswersCount = async (id: number): Promise<void> => {
  await pool.execute('UPDATE questions SET answers_count = answers_count - 1 WHERE id = ?', [id])
}

/**
 * 更新点赞数
 */
export const updateVotes = async (id: number, delta: number): Promise<void> => {
  await pool.execute('UPDATE questions SET votes = votes + ? WHERE id = ?', [delta, id])
}

/**
 * 分页查询问题列表
 */
export const findAll = async (options: {
  page: number
  pageSize: number
  sort: string
  keyword?: string
  tagId?: number
}): Promise<QuestionRow[]> => {
  let sql = 'SELECT q.* FROM questions q'
  const conditions: string[] = []
  const values: string[] = []

  // 标签筛选（通过关联表）
  if (options.tagId) {
    sql += ' INNER JOIN question_tags qt ON q.id = qt.question_id'
    conditions.push('qt.tag_id = ?')
    values.push(String(options.tagId))
  }

  // 关键词搜索
  if (options.keyword) {
    conditions.push('q.title LIKE ?')
    values.push(`%${options.keyword}%`)
  }

  // 未解决筛选
  if (options.sort === 'unanswered') {
    conditions.push('q.answers_count = 0')
  }

  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(' AND ')}`
  }

  // 排序
  switch (options.sort) {
    case 'hot':
      sql += ' ORDER BY (q.votes * 5 + q.answers_count * 3 + q.views * 0.1) DESC, q.created_at DESC'
      break
    case 'votes':
      sql += ' ORDER BY q.votes DESC, q.created_at DESC'
      break
    case 'views':
      sql += ' ORDER BY q.views DESC, q.created_at DESC'
      break
    case 'newest':
    case 'unanswered':
    default:
      sql += ' ORDER BY q.created_at DESC'
      break
  }

  // 分页
  const offset = (options.page - 1) * options.pageSize
  sql += ' LIMIT ? OFFSET ?'
  values.push(String(options.pageSize), String(offset))

  const [rows] = await pool.execute<QuestionRow[]>(sql, values)
  return rows
}

/**
 * 统计问题总数
 */
export const count = async (options: { keyword?: string; tagId?: number; unanswered?: boolean }): Promise<number> => {
  let sql = 'SELECT COUNT(*) as total FROM questions q'
  const conditions: string[] = []
  const values: string[] = []

  if (options.tagId) {
    sql += ' INNER JOIN question_tags qt ON q.id = qt.question_id'
    conditions.push('qt.tag_id = ?')
    values.push(String(options.tagId))
  }

  if (options.keyword) {
    conditions.push('q.title LIKE ?')
    values.push(`%${options.keyword}%`)
  }

  if (options.unanswered) {
    conditions.push('q.answers_count = 0')
  }

  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(' AND ')}`
  }

  const [rows] = await pool.execute<any[]>(sql, values)
  return rows[0].total
}

/**
 * 按用户 ID 分页查询问题列表
 */
export const findByUserId = async (userId: number, page: number, pageSize: number): Promise<QuestionRow[]> => {
  const offset = (page - 1) * pageSize
  const [rows] = await pool.execute<QuestionRow[]>(
    'SELECT * FROM questions WHERE author_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [userId, pageSize, offset]
  )
  return rows
}

/**
 * 统计某用户的问题数
 */
export const countByUserId = async (userId: number): Promise<number> => {
  const [rows] = await pool.execute<any[]>(
    'SELECT COUNT(*) as total FROM questions WHERE author_id = ?',
    [userId]
  )
  return rows[0].total
}

/**
 * 查询问题的标签 ID 列表
 */
export const findTagIds = async (questionId: number): Promise<number[]> => {
  const [rows] = await pool.execute<any[]>(
    'SELECT tag_id FROM question_tags WHERE question_id = ?',
    [questionId]
  )
  return rows.map((r) => r.tag_id)
}

/**
 * 设置问题的标签关联（事务内使用）
 * 先删除旧关联，再插入新关联
 */
export const setTagIds = async (connection: any, questionId: number, tagIds: number[]): Promise<void> => {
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

/**
 * 检查问题是否有回答
 */
export const hasAnswers = async (id: number): Promise<boolean> => {
  const [rows] = await pool.execute<any[]>(
    'SELECT COUNT(*) as total FROM answers WHERE question_id = ?',
    [id]
  )
  return rows[0].total > 0
}
