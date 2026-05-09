/**
 * @file 入参校验中间件
 * @description 基于 Joi 定义入参校验规则，校验不通过直接返回 400 参数错误
 * @create 2026-05-08
 */

import { Request, Response, NextFunction } from 'express'
import Joi from 'joi'
import { sendError } from '../utils/response'
import { ErrorCode } from '../utils/errors'

type ValidateTarget = 'body' | 'query' | 'params'

/**
 * 创建入参校验中间件
 * @param schema - Joi 校验 schema
 * @param target - 校验目标，默认 'body'
 * @returns Express 中间件函数
 */
export const validate = (schema: Joi.ObjectSchema, target: ValidateTarget = 'body') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const dataToValidate = req[target]
    const { error, value } = schema.validate(dataToValidate, { abortEarly: false, stripUnknown: true })

    if (error) {
      const message = error.details.map((detail) => detail.message).join('; ')
      sendError(res, ErrorCode.PARAM_ERROR, message)
      return
    }

    // Express 5 中 req.query 是只读的，需要使用 Object.assign 或单独处理
    if (target === 'query') {
      // 将验证后的值挂载到 req.queryParsed 上，供后续使用
      ;(req as any).queryParsed = value
    } else {
      req[target] = value
    }
    next()
  }
}
