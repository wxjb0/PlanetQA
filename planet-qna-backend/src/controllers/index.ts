/**
 * @file 控制器层统一导出
 * @description 统一导出所有控制器
 * @create 2026-05-08
 */

import * as userController from './user.controller'
import * as questionController from './question.controller'
import * as answerController from './answer.controller'
import * as voteController from './vote.controller'
import * as tagController from './tag.controller'
import * as pointsController from './points.controller'

export { userController, questionController, answerController, voteController, tagController, pointsController }
