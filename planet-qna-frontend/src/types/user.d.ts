export interface UserInfo {
  id: number
  username: string
  email: string
  avatar: string | null
  isAdmin: boolean
  points: number
  createdAt: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
}

export interface UpdateUserRequest {
  avatar?: string
  username?: string
}

export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

export interface LoginResponse {
  token: string
  user: UserInfo
}
