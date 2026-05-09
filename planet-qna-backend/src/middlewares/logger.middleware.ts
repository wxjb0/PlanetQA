import morgan from 'morgan'

morgan.token('timestamp', () => new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }))
morgan.token('color-status', (req, res) => {
  const status = res.statusCode
  if (status >= 500) return `\x1b[31m${status}\x1b[0m`
  if (status >= 400) return `\x1b[33m${status}\x1b[0m`
  if (status >= 300) return `\x1b[36m${status}\x1b[0m`
  return `\x1b[32m${status}\x1b[0m`
})

const loggerMiddleware = morgan(
  '\x1b[90m:timestamp\x1b[0m :method :url :color-status :res[content-length] - \x1b[90m:response-time ms\x1b[0m'
)

export default loggerMiddleware
