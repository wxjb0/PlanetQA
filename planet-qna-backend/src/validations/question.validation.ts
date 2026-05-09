/**
 * @file 问题模块 Joi 校验 Schema
 * @description 定义问题创建、更新、列表查询的参数校验规则
 * @create 2026-05-08
 */

import Joi from 'joi'

/** 创建问题校验 schema */
export const createQuestionSchema = Joi.object({
  title: Joi.string().min(5).max(100).required().messages({
    'string.min': '标题至少5个字符',
    'string.max': '标题最多100个字符',
    'any.required': '标题不能为空',
  }),
  content: Joi.string().min(20).max(5000).required().messages({
    'string.min': '内容至少20个字符',
    'string.max': '内容最多5000个字符',
    'any.required': '内容不能为空',
  }),
  tagIds: Joi.array().items(Joi.number().integer()).max(3).messages({
    'array.max': '最多选择3个标签',
  }),
})

/** 更新问题校验 schema */
export const updateQuestionSchema = Joi.object({
  title: Joi.string().min(5).max(100).messages({
    'string.min': '标题至少5个字符',
    'string.max': '标题最多100个字符',
  }),
  content: Joi.string().min(20).max(5000).messages({
    'string.min': '内容至少20个字符',
    'string.max': '内容最多5000个字符',
  }),
  tagIds: Joi.array().items(Joi.number().integer()).max(3).messages({
    'array.max': '最多选择3个标签',
  }),
}).min(1).messages({
  'object.min': '至少需要提供一个修改字段',
})

/** 问题列表查询校验 schema */
export const questionListQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(10),
  sort: Joi.string().valid('hot', 'newest', 'votes', 'views', 'unanswered').default('hot'),
  keyword: Joi.string().allow('').optional(),
  tag: Joi.string().allow('').optional(),
})
