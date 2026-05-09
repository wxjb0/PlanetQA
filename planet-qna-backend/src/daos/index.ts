/**
 * @file DAO 层统一导出
 * @description 统一导出所有数据访问对象
 * @create 2026-05-08
 */

import * as userDao from './user.dao'
import * as questionDao from './question.dao'
import * as answerDao from './answer.dao'
import * as voteDao from './vote.dao'
import * as tagDao from './tag.dao'
import * as pointsDao from './points.dao'

export { userDao, questionDao, answerDao, voteDao, tagDao, pointsDao }
