export interface PointsRecord {
  id: number
  userId: number
  pointsChange: number
  reason: string
  createdAt: string
}

export interface PointsLeaderboardItem {
  id: number
  username: string
  avatar: string | null
  points: number
}
