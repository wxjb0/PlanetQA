import request from './index'
import type { ApiResponse, TagInfo, CreateTagRequest, UpdateTagRequest } from '@/types'

export function getTags() {
  return request.get<ApiResponse<TagInfo[]>>('/tags')
}

export function createTag(data: CreateTagRequest) {
  return request.post<ApiResponse<{ id: number }>>('/tags', data)
}

export function updateTag(id: number, data: UpdateTagRequest) {
  return request.put<ApiResponse<null>>(`/tags/${id}`, data)
}

export function deleteTag(id: number) {
  return request.delete<ApiResponse<null>>(`/tags/${id}`)
}
