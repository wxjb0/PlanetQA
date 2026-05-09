import request from './index'
import type {
  ApiResponse,
  PaginatedData,
  QuestionListItem,
  QuestionDetail,
  CreateQuestionRequest,
  UpdateQuestionRequest,
  QuestionListQuery,
} from '@/types'

export function getQuestionList(params: QuestionListQuery) {
  return request.get<ApiResponse<PaginatedData<QuestionListItem>>>('/questions', { params })
}

export function getQuestionDetail(id: number) {
  return request.get<ApiResponse<QuestionDetail>>(`/questions/${id}`)
}

export function createQuestion(data: CreateQuestionRequest) {
  return request.post<ApiResponse<{ id: number }>>('/questions', data)
}

export function updateQuestion(id: number, data: UpdateQuestionRequest) {
  return request.put<ApiResponse<null>>(`/questions/${id}`, data)
}

export function deleteQuestion(id: number) {
  return request.delete<ApiResponse<null>>(`/questions/${id}`)
}
