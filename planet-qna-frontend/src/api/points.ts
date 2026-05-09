import request from './index'
import type { ApiResponse, PointsLeaderboardItem, PointsRecord } from '@/types'

export function getLeaderboard() {
  return request.get<ApiResponse<PointsLeaderboardItem[]>>('/points/leaderboard')
}

export function getMyRecords() {
  return request.get<ApiResponse<PointsRecord[]>>('/points/records')
}
