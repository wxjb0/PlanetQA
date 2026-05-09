/**
 * @file 统一响应格式工具
 * @description 封装成功/失败响应方法，保证接口响应格式一致
 * @create 2026-05-08
 */

import { Response } from 'express'
import { SuccessResponse, ErrorResponse } from '../types'

/**
 * 返回成功响应
 * @param res - Express Response 对象
 * @param data - 响应数据
 * @param message - 响应信息
 */
export const sendSuccess = <T>(res: Response, data: T, message = 'success'): void => {
  const response: SuccessResponse<T> = {
    code: 0,
    message,
    data,
  }
  res.json(response)
}

/**
 * 返回失败响应
 * @param res - Express Response 对象
 * @param code - 业务错误码
 * @param message - 错误信息
 */
export const sendError = (res: Response, code: number, message: string): void => {
  const response: ErrorResponse = {
    code,
    message,
    data: null,
  }
  res.json(response)
}
