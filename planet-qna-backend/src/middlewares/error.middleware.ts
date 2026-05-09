import { Request, Response, NextFunction } from 'express'
import { BusinessError, ErrorCode } from '../utils/errors'
import { sendError } from '../utils/response'

export const errorMiddleware = (err: Error, req: Request, res: Response, _next: NextFunction): void => {
  const timestamp = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
  console.error(`\x1b[31m[ERROR]\x1b[0m ${timestamp} ${req.method} ${req.url}`)
  console.error(`\x1b[31m  Message:\x1b[0m ${err.message}`)
  if (process.env.NODE_ENV === 'development') {
    console.error(`\x1b[31m  Stack:\x1b[0m ${err.stack}`)
  }

  // 业务异常
  if (err instanceof BusinessError) {
    sendError(res, err.code, err.message)
    return
  }

  // Multer 文件上传错误
  if (err.name === 'MulterError') {
    const multerErr = err as any
    switch (multerErr.code) {
      case 'LIMIT_FILE_SIZE':
        sendError(res, ErrorCode.PARAM_ERROR, '文件大小不能超过 2MB')
        return
      case 'LIMIT_UNEXPECTED_FILE':
        sendError(res, ErrorCode.PARAM_ERROR, '不支持的文件字段')
        return
      default:
        sendError(res, ErrorCode.PARAM_ERROR, `文件上传失败: ${multerErr.message}`)
        return
    }
  }

  // Multer 文件过滤错误（fileFilter 抛出的 Error）
  if (err.message && err.message.includes('仅支持')) {
    sendError(res, ErrorCode.PARAM_ERROR, err.message)
    return
  }

  // HTTP 状态码错误
  if ('status' in err && typeof (err as any).status === 'number') {
    const status = (err as any).status
    const messages: Record<number, string> = {
      400: '请求参数错误',
      401: '未登录，请先登录',
      403: '无权限访问',
      404: '请求的资源不存在',
      405: '请求方法不允许',
      413: '请求体过大',
      429: '请求过于频繁，请稍后重试',
    }
    sendError(res, ErrorCode.PARAM_ERROR, messages[status] || `请求错误 (${status})`)
    return
  }

  // 系统异常
  sendError(res, ErrorCode.SYSTEM_ERROR, '系统异常，请稍后重试')
}
