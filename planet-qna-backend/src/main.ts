import app from './app'
import pool from './config/database'

const PORT = parseInt(process.env.PORT || '3000', 10)

const startServer = async (): Promise<void> => {
  try {
    const connection = await pool.getConnection()
    console.log('\x1b[32m[Database]\x1b[0m MySQL 连接成功')
    connection.release()

    app.listen(PORT, () => {
      console.log('\x1b[36m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m')
      console.log(`\x1b[32m  ✓ 星球问答后端服务已启动\x1b[0m`)
      console.log(`\x1b[36m  → Local:   http://localhost:${PORT}\x1b[0m`)
      console.log(`\x1b[90m  → ENV:     ${process.env.NODE_ENV || 'development'}\x1b[0m`)
      console.log('\x1b[36m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m')
    })
  } catch (error) {
    console.error('\x1b[31m[Server] 服务启动失败:\x1b[0m', error)
    process.exit(1)
  }
}

startServer()
