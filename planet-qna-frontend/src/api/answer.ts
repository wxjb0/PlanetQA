import request from './index'
import type { ApiResponse, AnswerListItem, CreateAnswerRequest } from '@/types'

export function getAnswerList(questionId: number, params?: { page?: number; pageSize?: number }) {
  return request.get<ApiResponse<{ list: AnswerListItem[]; total: number }>>(
    `/questions/${questionId}/answers`,
    { params }
  )
}

export function createAnswer(questionId: number, data: CreateAnswerRequest) {
  return request.post<ApiResponse<{ id: number }>>(`/questions/${questionId}/answers`, data)
}

export function acceptAnswer(questionId: number, answerId: number) {
  return request.put<ApiResponse<null>>(`/questions/${questionId}/answers/${answerId}/accept`)
}

export function deleteAnswer(questionId: number, answerId: number) {
  return request.delete<ApiResponse<null>>(`/questions/${questionId}/answers/${answerId}`)
}
