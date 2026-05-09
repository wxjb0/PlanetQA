import request from './index'
import type { ApiResponse, VoteResult } from '@/types'

export function voteQuestion(questionId: number) {
  return request.post<ApiResponse<VoteResult>>(`/questions/${questionId}/vote`)
}

export function voteAnswer(answerId: number) {
  return request.post<ApiResponse<VoteResult>>(`/answers/${answerId}/vote`)
}
