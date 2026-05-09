/**
 * @file 数据库连接配置
 * @description 配置 MySQL 连接池，支持 Promise API
 * @create 2026-05-08
 */

import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config({ path: `.env.${process.env.NODE_ENV || 'development'}` })

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_DATABASE || 'planet_qna',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
}

const pool = mysql.createPool(dbConfig)

export default pool
