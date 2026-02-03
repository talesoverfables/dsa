'use client'

import { create } from 'zustand'
import { setAuthToken } from './api'

interface User {
  id: string
  email: string
  role: 'student' | 'faculty' | 'admin' | 'dean' | 'club' | 'unknown'
}

interface AuthStore {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (user: User, token: string) => void
  logout: () => void
  setUser: (user: User) => void
  setToken: (token: string) => void
}

export const useAuth = create<AuthStore>((set) => {
  // Load from localStorage on initialization
  let initialUser: User | null = null
  let initialToken: string | null = null
  
  if (typeof window !== 'undefined') {
    const savedToken = localStorage.getItem('access_token')
    const savedUser = localStorage.getItem('user')
    if (savedToken && savedUser) {
      initialToken = savedToken
      initialUser = JSON.parse(savedUser)
      setAuthToken(savedToken)
    }
  }

  return {
    user: initialUser,
    token: initialToken,
    isLoading: false,
    login: (user, token) => {
      localStorage.setItem('access_token', token)
      localStorage.setItem('user', JSON.stringify(user))
      setAuthToken(token)
      set({ user, token })
    },
    logout: () => {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')
      setAuthToken('')
      set({ user: null, token: null })
    },
    setUser: (user) => set({ user }),
    setToken: (token) => {
      localStorage.setItem('token', token)
      setAuthToken(token)
      set({ token })
    },
  }
})
