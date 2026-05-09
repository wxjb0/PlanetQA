/**
 * @file 用户服务层
 * @description 处理用户注册、登录、信息修改等业务逻辑
 * @create 2026-05-08
 */

import * as userDao from '../daos/user.dao'
import * as pointsService from './points.service'
import { RegisterRequest, LoginRequest, UpdateUserRequest, ChangePasswordRequest, UserWithoutPassword } from '../types/user.types'
import { hashPassword, comparePassword } from '../utils/password'
import { generateToken } from '../utils/jwt'
import { BusinessError, ErrorCode } from '../utils/errors'

/**
 * 将数据库行转换为不含密码的用户信息
 */
const toUserWithoutPassword = (row: { id: number; username: string; email: string; avatar: string | null; is_admin: number; points: number; created_at: string }): UserWithoutPassword => ({
  id: row.id,
  username: row.username,
  email: row.email,
  avatar: row.avatar,
  isAdmin: row.is_admin === 1,
  points: row.points,
  createdAt: row.created_at,
})

/**
 * 用户注册
 */
export const register = async (data: RegisterRequest): Promise<{ userId: number }> => {
  const existingUsername = await userDao.findByUsername(data.username)
  if (existingUsername) {
    throw new BusinessError(ErrorCode.USERNAME_EXISTS, '用户名已存在')
  }

  const existingEmail = await userDao.findByEmail(data.email)
  if (existingEmail) {
    throw new BusinessError(ErrorCode.EMAIL_EXISTS, '邮箱已被注册')
  }

  const hashedPassword = await hashPassword(data.password)
  const userId = await userDao.create({
    username: data.username,
    email: data.email,
    password: hashedPassword,
  })

  return { userId }
}

/**
 * 用户登录
 * 每日首次登录发放 +2 积分
 */
export const login = async (data: LoginRequest): Promise<{ token: string; user: UserWithoutPassword }> => {
  const user = await userDao.findByEmail(data.email)
  if (!user) {
    throw new BusinessError(ErrorCode.USER_NOT_FOUND, '用户不存在')
  }

  const isPasswordValid = await comparePassword(data.password, user.password)
  if (!isPasswordValid) {
    throw new BusinessError(ErrorCode.PASSWORD_ERROR, '密码错误')
  }

  // 每日首次登录积分
  const today = new Date().toISOString().slice(0, 10)
  if (user.last_login_date !== today) {
    await pointsService.addPoints(user.id, 2, '每日首次登录')
    await userDao.updateLastLoginDate(user.id, today)
  }

  const token = generateToken({ userId: user.id, isAdmin: user.is_admin === 1 })

  // 重新获取用户信息（积分可能已更新）
  const updatedUser = await userDao.findById(user.id)

  return {
    token,
    user: toUserWithoutPassword(updatedUser!),
  }
}

/**
 * 获取用户信息
 */
export const getUserInfo = async (userId: number): Promise<UserWithoutPassword> => {
  const user = await userDao.findById(userId)
  if (!user) {
    throw new BusinessError(ErrorCode.USER_NOT_FOUND, '用户不存在')
  }
  return toUserWithoutPassword(user)
}

/**
 * 更新用户信息
 */
export const updateUserInfo = async (userId: number, data: UpdateUserRequest): Promise<UserWithoutPassword> => {
  const user = await userDao.findById(userId)
  if (!user) {
    throw new BusinessError(ErrorCode.USER_NOT_FOUND, '用户不存在')
  }

  if (data.username && data.username !== user.username) {
    const existing = await userDao.findByUsername(data.username)
    if (existing) {
      throw new BusinessError(ErrorCode.USERNAME_EXISTS, '用户名已存在')
    }
  }

  await userDao.updateById(userId, data)
  const updatedUser = await userDao.findById(userId)
  return toUserWithoutPassword(updatedUser!)
}

/**
 * 修改密码
 */
export const changePassword = async (userId: number, data: ChangePasswordRequest): Promise<void> => {
  const user = await userDao.findById(userId)
  if (!user) {
    throw new BusinessError(ErrorCode.USER_NOT_FOUND, '用户不存在')
  }

  const isPasswordValid = await comparePassword(data.oldPassword, user.password)
  if (!isPasswordValid) {
    throw new BusinessError(ErrorCode.PASSWORD_ERROR, '原密码错误')
  }

  const hashedPassword = await hashPassword(data.newPassword)
  await userDao.updateById(userId, { password: hashedPassword })
}

/**
 * 获取积分排行榜 Top N
 */
export const getPointsLeaderboard = async (limit = 10) => {
  return pointsService.getLeaderboard(limit)
}
