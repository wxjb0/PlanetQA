/**
 * @file 回答数据访问层
 * @description 封装回答表的所有数据库操作
 * @create 2026-05-08
 */

import pool from '../config/database'
import { AnswerRow } from '../types/answer.types'

/**
 * 按 ID 查询回答
 * @param id - 回答 ID
 * @returns 回答行数据或 null
 */
export const findById = async (id: number): Promise<AnswerRow | null> => {
  const [rows] = await pool.execute<AnswerRow[]>('SELECT * FROM answers WHERE id = ?', [id])
  return rows[0] || null
}

/**
 * 按问题 ID 分页查询回答列表
 * @param questionId - 问题 ID
 * @param page - 页码
 * @param pageSize - 每页数量
 * @returns 回答列表（已采纳的回答排最前）
 */
export const findByQuestionId = async (questionId: number, page: number, pageSize: number): Promise<AnswerRow[]> => {
  const offset = (page - 1) * pageSize
  const [rows] = await pool.execute<AnswerRow[]>(
    'SELECT * FROM answers WHERE question_id = ? ORDER BY is_accepted DESC, votes DESC, created_at ASC LIMIT ? OFFSET ?',
    [questionId, pageSize, offset]
  )
  return rows
}

/**
 * 统计某问题的回答数
 * @param questionId - 问题 ID
 * @returns 回答数
 */
export const countByQuestionId = async (questionId: number): Promise<number> => {
  const [rows] = await pool.execute<any[]>('SELECT COUNT(*) as total FROM answers WHERE question_id = ?', [questionId])
  return rows[0].total
}

/**
 * 创建回答
 * @param data - 回答数据
 * @returns 新回答 ID
 */
export const create = async (data: { content: string; questionId: number; authorId: number }): Promise<number> => {
  const [result] = await pool.execute(
    'INSERT INTO answers (content, question_id, author_id) VALUES (?, ?, ?)',
    [data.content, data.questionId, data.authorId]
  )
  return (result as any).insertId
}

/**
 * 删除回答
 * @param id - 回答 ID
 */
export const deleteById = async (id: number): Promise<void> => {
  await pool.execute('DELETE FROM answers WHERE id = ?', [id])
}

/**
 * 更新点赞数
 * @param id - 回答 ID
 * @param delta - 变动值
 */
export const updateVotes = async (id: number, delta: number): Promise<void> => {
  await pool.execute('UPDATE answers SET votes = votes + ? WHERE id = ?', [delta, id])
}

/**
 * 设置采纳状态
 * @param id - 回答 ID
 * @param isAccepted - 是否采纳
 */
export const setAccepted = async (id: number, isAccepted: boolean): Promise<void> => {
  await pool.execute('UPDATE answers SET is_accepted = ? WHERE id = ?', [isAccepted ? 1 : 0, id])
}

/**
 * 按用户 ID 分页查询回答列表
 */
export const findByUserId = async (userId: number, page: number, pageSize: number): Promise<AnswerRow[]> => {
  const offset = (page - 1) * pageSize
  const [rows] = await pool.execute<AnswerRow[]>(
    'SELECT * FROM answers WHERE author_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [userId, pageSize, offset]
  )
  return rows
}

/**
 * 统计某用户的回答数
 */
export const countByUserId = async (userId: number): Promise<number> => {
  const [rows] = await pool.execute<any[]>(
    'SELECT COUNT(*) as total FROM answers WHERE author_id = ?',
    [userId]
  )
  return rows[0].total
}

/**
 * 查找某问题已采纳的回答
 * @param questionId - 问题 ID
 * @returns 已采纳的回答或 null
 */
export const findAcceptedByQuestionId = async (questionId: number): Promise<AnswerRow | null> => {
  const [rows] = await pool.execute<AnswerRow[]>(
    'SELECT * FROM answers WHERE question_id = ? AND is_accepted = 1',
    [questionId]
  )
  return rows[0] || null
}
