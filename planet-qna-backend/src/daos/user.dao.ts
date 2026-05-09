/**
 * @file 用户数据访问层
 * @description 封装用户表的所有数据库操作
 * @create 2026-05-08
 */

import pool from '../config/database'
import { UserRow } from '../types/user.types'

/**
 * 按邮箱查询用户
 */
export const findByEmail = async (email: string): Promise<UserRow | null> => {
  const [rows] = await pool.execute<UserRow[]>('SELECT * FROM users WHERE email = ?', [email])
  return rows[0] || null
}

/**
 * 按用户名查询用户
 */
export const findByUsername = async (username: string): Promise<UserRow | null> => {
  const [rows] = await pool.execute<UserRow[]>('SELECT * FROM users WHERE username = ?', [username])
  return rows[0] || null
}

/**
 * 按 ID 查询用户
 */
export const findById = async (id: number): Promise<UserRow | null> => {
  const [rows] = await pool.execute<UserRow[]>('SELECT * FROM users WHERE id = ?', [id])
  return rows[0] || null
}

/**
 * 创建用户
 */
export const create = async (data: { username: string; email: string; password: string }): Promise<number> => {
  const [result] = await pool.execute(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
    [data.username, data.email, data.password]
  )
  return (result as any).insertId
}

/**
 * 更新用户信息
 */
export const updateById = async (id: number, data: { avatar?: string; username?: string; password?: string }): Promise<void> => {
  const fields: string[] = []
  const values: string[] = []

  if (data.avatar !== undefined) {
    fields.push('avatar = ?')
    values.push(data.avatar)
  }
  if (data.username !== undefined) {
    fields.push('username = ?')
    values.push(data.username)
  }
  if (data.password !== undefined) {
    fields.push('password = ?')
    values.push(data.password)
  }

  if (fields.length === 0) return

  values.push(String(id))
  await pool.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values)
}

/**
 * 更新用户积分（事务内使用）
 */
export const updatePoints = async (id: number, delta: number): Promise<void> => {
  await pool.execute('UPDATE users SET points = points + ? WHERE id = ?', [delta, id])
}

/**
 * 更新用户登录日期
 */
export const updateLastLoginDate = async (id: number, date: string): Promise<void> => {
  await pool.execute('UPDATE users SET last_login_date = ? WHERE id = ?', [date, id])
}

/**
 * 分页查询所有用户（管理员）
 */
export const findAll = async (page: number, pageSize: number): Promise<UserRow[]> => {
  const offset = (page - 1) * pageSize
  const [rows] = await pool.execute<UserRow[]>(
    'SELECT id, username, email, avatar, is_admin, points, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [String(pageSize), String(offset)]
  )
  return rows
}

/**
 * 统计用户总数
 */
export const countAll = async (): Promise<number> => {
  const [rows] = await pool.execute<any[]>('SELECT COUNT(*) as total FROM users')
  return rows[0].total
}
