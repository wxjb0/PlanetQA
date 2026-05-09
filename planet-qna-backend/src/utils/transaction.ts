/**
 * @file 数据库事务工具
 * @description 封装数据库事务的开启、提交、回滚操作，保证多表操作的原子性
 * @create 2026-05-08
 */

import { PoolConnection } from 'mysql2/promise'
import pool from '../config/database'

/**
 * 执行数据库事务
 * @param callback - 事务回调函数，接收事务连接对象，在回调中执行多表操作
 * @returns 事务回调函数的返回值
 * @throws 事务执行失败时自动回滚并抛出异常
 */
export const executeTransaction = async <T>(callback: (connection: PoolConnection) => Promise<T>): Promise<T> => {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const result = await callback(connection)
    await connection.commit()
    return result
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
