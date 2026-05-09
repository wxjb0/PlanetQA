/**
 * @file 数据库初始化脚本
 * @description 自动创建数据库和表结构
 * @create 2026-05-08
 */

import mysql from 'mysql2/promise'
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'

dotenv.config({ path: `.env.${process.env.NODE_ENV || 'development'}` })

const initDatabase = async (): Promise<void> => {
  // 先连接 MySQL（不指定数据库），创建数据库
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    multipleStatements: true,
  })

  console.log('[DB Init] 连接 MySQL 成功')

  // 读取 SQL 文件
  const sqlPath = path.join(__dirname, 'init.sql')
  const sql = fs.readFileSync(sqlPath, 'utf-8')

  // 执行 SQL
  await connection.query(sql)
  console.log('[DB Init] 数据库初始化完成')

  await connection.end()
  console.log('[DB Init] 连接已关闭')
}

initDatabase()
  .then(() => {
    process.exit(0)
  })
  .catch((err) => {
    console.error('[DB Init] 初始化失败:', err)
    process.exit(1)
  })
