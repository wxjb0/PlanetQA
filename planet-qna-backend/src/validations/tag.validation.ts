/**
 * @file 标签模块 Joi 校验 Schema
 * @description 定义标签创建、更新的参数校验规则
 * @create 2026-05-08
 */

import Joi from 'joi'

/** 创建标签校验 schema */
export const createTagSchema = Joi.object({
  name: Joi.string().min(1).max(20).required().messages({
    'string.min': '标签名至少1个字符',
    'string.max': '标签名最多20个字符',
    'any.required': '标签名不能为空',
  }),
  color: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).default('#007AFF').messages({
    'string.pattern.base': '颜色格式不正确，需为 #RRGGBB',
  }),
})

/** 更新标签校验 schema */
export const updateTagSchema = Joi.object({
  name: Joi.string().min(1).max(20).messages({
    'string.min': '标签名至少1个字符',
    'string.max': '标签名最多20个字符',
  }),
  color: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/).messages({
    'string.pattern.base': '颜色格式不正确，需为 #RRGGBB',
  }),
}).min(1).messages({
  'object.min': '至少需要提供一个修改字段',
})
