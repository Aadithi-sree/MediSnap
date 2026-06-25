import { create } from "zustand"
import api from "@/api/client"
import type { User } from "@/types"

interface AuthState {
  user: User | null
  loading: boolean
  initialized: boolean
  error: string | null
  init: () => Promise<void>
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, displayName?: string) => Promise<void>
  googleAuth: (email: string, displayName?: string, avatarUrl?: string) => Promise<void>
  logout: () => void
  updateProfile: (data: Partial<User>) => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,
  error: null,

  init: async () => {
    const token = api.getToken()
    if (!token) {
      set({ initialized: true })
      return
    }
    try {
      const { user } = await api.getMe()
      set({ user, initialized: true })
    } catch {
      api.setToken(null)
      set({ initialized: true })
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { token, user } = await api.login(email, password)
      api.setToken(token)
      set({ user, loading: false, error: null })
    } catch (e: any) {
      set({ loading: false, error: e.message })
      throw e
    }
  },

  signup: async (email, password, displayName) => {
    set({ loading: true, error: null })
    try {
      const { token, user } = await api.signup(email, password, displayName)
      api.setToken(token)
      set({ user, loading: false, error: null })
    } catch (e: any) {
      set({ loading: false, error: e.message })
      throw e
    }
  },

  googleAuth: async (email, displayName, avatarUrl) => {
    set({ loading: true, error: null })
    try {
      const { token, user } = await api.googleAuth(email, displayName, avatarUrl)
      api.setToken(token)
      set({ user, loading: false, error: null })
    } catch (e: any) {
      set({ loading: false, error: e.message })
      throw e
    }
  },

  logout: () => {
    api.setToken(null)
    set({ user: null, error: null })
  },

  updateProfile: async (data) => {
    const { user } = await api.updateProfile(data)
    set({ user })
  },

  clearError: () => set({ error: null }),
}))
