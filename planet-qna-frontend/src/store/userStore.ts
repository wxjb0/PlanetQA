import { create } from 'zustand'
import type { UserInfo } from '@/types'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { getMe } from '@/api/user'

interface UserState {
  token: string | null
  user: UserInfo | null
  isLoggedIn: boolean
  setAuth: (token: string, user: UserInfo) => void
  logout: () => void
  fetchUser: () => Promise<void>
}

export const useUserStore = create<UserState>((set) => ({
  token: getToken(),
  user: null,
  isLoggedIn: !!getToken(),

  setAuth: (token, user) => {
    setToken(token)
    set({ token, user, isLoggedIn: true })
  },

  logout: () => {
    removeToken()
    set({ token: null, user: null, isLoggedIn: false })
  },

  fetchUser: async () => {
    try {
      const res = await getMe()
      set({ user: res.data.data, isLoggedIn: true })
    } catch {
      removeToken()
      set({ token: null, user: null, isLoggedIn: false })
    }
  },
}))
