/**
 * @file 服务层统一导出
 * @description 统一导出所有服务
 * @create 2026-05-08
 */

import * as userService from './user.service'
import * as questionService from './question.service'
import * as answerService from './answer.service'
import * as voteService from './vote.service'
import * as tagService from './tag.service'
import * as pointsService from './points.service'

export { userService, questionService, answerService, voteService, tagService, pointsService }
