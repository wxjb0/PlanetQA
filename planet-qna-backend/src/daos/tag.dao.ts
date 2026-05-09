/**
 * @file 标签数据访问层
 * @description 封装标签表的所有数据库操作
 * @create 2026-05-08
 */

import pool from '../config/database'
import { TagRow } from '../types/tag.types'

/**
 * 查询所有标签
 * @returns 标签列表
 */
export const findAll = async (): Promise<TagRow[]> => {
  const [rows] = await pool.execute<TagRow[]>('SELECT * FROM tags ORDER BY id ASC')
  return rows
}

/**
 * 按 ID 查询标签
 * @param id - 标签 ID
 * @returns 标签行数据或 null
 */
export const findById = async (id: number): Promise<TagRow | null> => {
  const [rows] = await pool.execute<TagRow[]>('SELECT * FROM tags WHERE id = ?', [id])
  return rows[0] || null
}

/**
 * 按名称查询标签
 * @param name - 标签名称
 * @returns 标签行数据或 null
 */
export const findByName = async (name: string): Promise<TagRow | null> => {
  const [rows] = await pool.execute<TagRow[]>('SELECT * FROM tags WHERE name = ?', [name])
  return rows[0] || null
}

/**
 * 创建标签
 * @param data - 标签数据
 * @returns 新标签 ID
 */
export const create = async (data: { name: string; color: string }): Promise<number> => {
  const [result] = await pool.execute(
    'INSERT INTO tags (name, color) VALUES (?, ?)',
    [data.name, data.color]
  )
  return (result as any).insertId
}

/**
 * 更新标签
 * @param id - 标签 ID
 * @param data - 要更新的字段
 */
export const updateById = async (id: number, data: { name?: string; color?: string }): Promise<void> => {
  const fields: string[] = []
  const values: string[] = []

  if (data.name !== undefined) {
    fields.push('name = ?')
    values.push(data.name)
  }
  if (data.color !== undefined) {
    fields.push('color = ?')
    values.push(data.color)
  }

  if (fields.length === 0) return

  values.push(String(id))
  await pool.execute(`UPDATE tags SET ${fields.join(', ')} WHERE id = ?`, values)
}

/**
 * 删除标签
 * @param id - 标签 ID
 */
export const deleteById = async (id: number): Promise<void> => {
  await pool.execute('DELETE FROM tags WHERE id = ?', [id])
}

/**
 * 统计标签被使用次数
 * @param tagId - 标签 ID
 * @returns 使用次数
 */
export const countUsage = async (tagId: number): Promise<number> => {
  const [rows] = await pool.execute<any[]>(
    'SELECT COUNT(*) as total FROM question_tags WHERE tag_id = ?',
    [tagId]
  )
  return rows[0].total
}

/**
 * 批量查询标签（根据 ID 列表）
 * @param ids - 标签 ID 列表
 * @returns 标签列表
 */
export const findByIds = async (ids: number[]): Promise<TagRow[]> => {
  if (ids.length === 0) return []
  const placeholders = ids.map(() => '?').join(',')
  const [rows] = await pool.execute<TagRow[]>(
    `SELECT * FROM tags WHERE id IN (${placeholders})`,
    ids
  )
  return rows
}
