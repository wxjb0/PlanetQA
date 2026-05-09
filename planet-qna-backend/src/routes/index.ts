/**
 * @file 路由统一注册
 * @description 注册所有业务模块路由
 * @create 2026-05-08
 */

import { Router } from 'express'
import userRoutes from './user.routes'
import questionRoutes from './question.routes'
import answerRoutes from './answer.routes'
import voteRoutes from './vote.routes'
import tagRoutes from './tag.routes'
import pointsRoutes from './points.routes'

const router = Router()

// 注册各模块路由
router.use('/users', userRoutes)
router.use('/questions', questionRoutes)
router.use('/questions/:questionId/answers', answerRoutes)
router.use('/', voteRoutes)
router.use('/tags', tagRoutes)
router.use('/points', pointsRoutes)

export default router
