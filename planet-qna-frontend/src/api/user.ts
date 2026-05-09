import request from './index'
import type {
  ApiResponse,
  PaginatedData,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserInfo,
  UpdateUserRequest,
  ChangePasswordRequest,
  QuestionListItem,
  AnswerListItem,
} from '@/types'

export function login(data: LoginRequest) {
  return request.post<ApiResponse<LoginResponse>>('/users/login', data)
}

export function register(data: RegisterRequest) {
  return request.post<ApiResponse<{ id: number }>>('/users/register', data)
}

export function getMe() {
  return request.get<ApiResponse<UserInfo>>('/users/me')
}

export function updateMe(data: UpdateUserRequest) {
  return request.put<ApiResponse<UserInfo>>('/users/me', data)
}

export function changePassword(data: ChangePasswordRequest) {
  return request.put<ApiResponse<null>>('/users/me/password', data)
}

export function uploadAvatar(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<ApiResponse<UserInfo>>('/users/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export function getMyQuestions(params?: { page?: number; pageSize?: number }) {
  return request.get<ApiResponse<PaginatedData<QuestionListItem>>>('/users/me/questions', { params })
}

export function getMyAnswers(params?: { page?: number; pageSize?: number }) {
  return request.get<ApiResponse<PaginatedData<AnswerListItem>>>('/users/me/answers', { params })
}
