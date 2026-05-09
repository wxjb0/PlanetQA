/**
 * @file 用户模块 Joi 校验 Schema
 * @description 定义用户注册、登录、更新信息的参数校验规则
 * @create 2026-05-08
 */

import Joi from 'joi'

/** 注册校验 schema */
export const registerSchema = Joi.object({
  username: Joi.string().min(3).max(50).required().messages({
    'string.min': '用户名至少3个字符',
    'string.max': '用户名最多50个字符',
    'any.required': '用户名不能为空',
  }),
  email: Joi.string().email().required().messages({
    'string.email': '邮箱格式不正确',
    'any.required': '邮箱不能为空',
  }),
  password: Joi.string().min(6).max(20).required().messages({
    'string.min': '密码至少6个字符',
    'string.max': '密码最多20个字符',
    'any.required': '密码不能为空',
  }),
})

/** 登录校验 schema */
export const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': '邮箱格式不正确',
    'any.required': '邮箱不能为空',
  }),
  password: Joi.string().required().messages({
    'any.required': '密码不能为空',
  }),
})

/** 更新用户信息校验 schema */
export const updateUserSchema = Joi.object({
  username: Joi.string().min(3).max(50).messages({
    'string.min': '用户名至少3个字符',
    'string.max': '用户名最多50个字符',
  }),
  avatar: Joi.string().allow(null, '').messages({
    'string.base': '头像地址格式不正确',
  }),
}).min(1).messages({
  'object.min': '至少需要提供一个修改字段',
})

/** 修改密码校验 schema */
export const changePasswordSchema = Joi.object({
  oldPassword: Joi.string().required().messages({
    'any.required': '原密码不能为空',
  }),
  newPassword: Joi.string().min(6).max(20).required().messages({
    'string.min': '新密码至少6个字符',
    'string.max': '新密码最多20个字符',
    'any.required': '新密码不能为空',
  }),
})
