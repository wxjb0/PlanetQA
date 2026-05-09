/**
 * @file 密码加密与校验工具
 * @description 使用 bcrypt 算法进行密码单向加密与校验
 * @create 2026-05-08
 */

import bcrypt from 'bcrypt'

const SALT_ROUNDS = 10

/**
 * 对明文密码进行 bcrypt 加密
 * @param password - 明文密码
 * @returns 加密后的密码哈希值
 */
export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS)
}

/**
 * 校验密码是否正确
 * @param password - 用户输入的明文密码
 * @param hashedPassword - 数据库中存储的加密密码
 * @returns 校验结果，true 表示密码正确，false 表示密码错误
 */
export const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return bcrypt.compare(password, hashedPassword)
}
