/**
 * @file 投票服务层
 * @description 处理点赞/取消点赞的业务逻辑
 * @create 2026-05-08
 */

import * as voteDao from '../daos/vote.dao'
import * as questionDao from '../daos/question.dao'
import * as answerDao from '../daos/answer.dao'
import { TargetType, VoteResult } from '../types/vote.types'
import { BusinessError, ErrorCode } from '../utils/errors'
import { executeTransaction } from '../utils/transaction'

/**
 * 切换投票状态（点赞/取消点赞）
 */
export const toggleVote = async (userId: number, targetType: TargetType, targetId: number): Promise<VoteResult> => {
  // 校验目标是否存在
  if (targetType === 'question') {
    const question = await questionDao.findById(targetId)
    if (!question) {
      throw new BusinessError(ErrorCode.QUESTION_NOT_FOUND, '问题不存在')
    }
  } else {
    const answer = await answerDao.findById(targetId)
    if (!answer) {
      throw new BusinessError(ErrorCode.ANSWER_NOT_FOUND, '回答不存在')
    }
  }

  const existingVote = await voteDao.findVote(userId, targetType, targetId)

  if (existingVote) {
    // 取消点赞
    await executeTransaction(async (connection) => {
      await connection.execute(
        'DELETE FROM votes WHERE user_id = ? AND target_type = ? AND target_id = ?',
        [userId, targetType, targetId]
      )
      const table = targetType === 'question' ? 'questions' : 'answers'
      await connection.execute(`UPDATE ${table} SET votes = votes - 1 WHERE id = ?`, [targetId])
    })

    const votes = targetType === 'question'
      ? (await questionDao.findById(targetId))?.votes || 0
      : (await answerDao.findById(targetId))?.votes || 0

    return { voted: false, votes }
  } else {
    // 点赞
    await executeTransaction(async (connection) => {
      await connection.execute(
        'INSERT INTO votes (user_id, target_type, target_id) VALUES (?, ?, ?)',
        [userId, targetType, targetId]
      )
      const table = targetType === 'question' ? 'questions' : 'answers'
      await connection.execute(`UPDATE ${table} SET votes = votes + 1 WHERE id = ?`, [targetId])
    })

    const votes = targetType === 'question'
      ? (await questionDao.findById(targetId))?.votes || 0
      : (await answerDao.findById(targetId))?.votes || 0

    return { voted: true, votes }
  }
}
