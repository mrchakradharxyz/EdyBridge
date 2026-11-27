import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User } from '../types'
import api from '../utils/api'

interface AuthState {
  user: User | null
  access_token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, full_name: string, password: string) => Promise<void>
  logout: () => void
  fetchMe: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      access_token: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password })
        localStorage.setItem('access_token', data.access_token)
        localStorage.setItem('refresh_token', data.refresh_token)
        set({ access_token: data.access_token, isAuthenticated: true })
        const me = await api.get('/student/me')
        set({ user: me.data })
      },

      register: async (email, full_name, password) => {
        const { data } = await api.post('/auth/register', { email, full_name, password })
        localStorage.setItem('access_token', data.access_token)
        localStorage.setItem('refresh_token', data.refresh_token)
        set({ access_token: data.access_token, isAuthenticated: true })
        const me = await api.get('/student/me')
        set({ user: me.data })
      },

      logout: () => {
        localStorage.clear()
        set({ user: null, access_token: null, isAuthenticated: false })
      },

      fetchMe: async () => {
        try {
          const { data } = await api.get('/student/me')
          set({ user: data, isAuthenticated: true })
        } catch {
          set({ user: null, isAuthenticated: false })
        }
      },
    }),
    { name: 'auth-storage', partialize: (s) => ({ access_token: s.access_token }) }
  )
)