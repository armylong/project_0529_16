import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User } from '../types'

interface AuthState {
  token: string | null
  user: User | null
  setAuth: (token: string, user: User) => void
  clearAuth: () => void
  initializeAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      clearAuth: () => {
        localStorage.removeItem('token')
        set({ token: null, user: null })
      },
      initializeAuth: () => {
        const token = localStorage.getItem('token')
        if (token) {
          set({ token })
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)
