import { ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/api/client'

export interface AuthUser {
  id: string
  username: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const ready = ref(false)

  async function refresh() {
    try {
      const data = await api<{ user: AuthUser }>('/api/auth/me')
      user.value = data.user
    } catch {
      user.value = null
    } finally {
      ready.value = true
    }
  }

  async function register(username: string, password: string) {
    const data = await api<{ user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    user.value = data.user
  }

  async function login(username: string, password: string) {
    const data = await api<{ user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    user.value = data.user
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' })
    user.value = null
  }

  return { user, ready, refresh, register, login, logout }
})
