/**
 * @file 业务异常类
 * @description 定义业务异常，携带错误码与错误信息，便于全局错误处理中间件统一捕获
 * @create 2026-05-08
 */

/** 全局错误码 */
export enum ErrorCode {
  /** 通用成功 */
  SUCCESS = 0,
  /** 系统异常 */
  SYSTEM_ERROR = 10000,
  /** 参数错误 */
  PARAM_ERROR = 10001,
  /** 未授权 */
  UNAUTHORIZED = 10002,
  /** 禁止访问 */
  FORBIDDEN = 10003,

  /** 用户不存在 */
  USER_NOT_FOUND = 11001,
  /** 用户名已存在 */
  USERNAME_EXISTS = 11002,
  /** 密码错误 */
  PASSWORD_ERROR = 11003,
  /** 邮箱已存在 */
  EMAIL_EXISTS = 11004,

  /** 问题不存在 */
  QUESTION_NOT_FOUND = 12001,
  /** 无权限编辑该问题 */
  QUESTION_NO_PERMISSION = 12002,

  /** 回答不存在 */
  ANSWER_NOT_FOUND = 13001,
  /** 仅提问者可采纳最佳答案 */
  ANSWER_ONLY_OWNER_ACCEPT = 13002,

  /** 标签不存在 */
  TAG_NOT_FOUND = 14001,
  /** 标签已被使用，无法删除 */
  TAG_IN_USE = 14002,
}

/**
 * 业务异常类
 * 继承 Error，携带业务错误码，便于区分业务异常与系统异常
 */
export class BusinessError extends Error {
  public code: number

  constructor(code: number, message: string) {
    super(message)
    this.name = 'BusinessError'
    this.code = code
  }
}
