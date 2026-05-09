/**
 * @file 回答模块 Joi 校验 Schema
 * @description 定义回答创建的参数校验规则
 * @create 2026-05-08
 */

import Joi from 'joi'

/** 创建回答校验 schema */
export const createAnswerSchema = Joi.object({
  content: Joi.string().min(20).max(3000).required().messages({
    'string.min': '回答内容至少20个字符',
    'string.max': '回答内容最多3000个字符',
    'any.required': '回答内容不能为空',
  }),
})
