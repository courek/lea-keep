<script setup lang="ts">
import { ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'
import type { ThemePreference } from '@/theme'

const auth = useAuthStore()
const theme = useThemeStore()
const mode = ref<'login' | 'register'>('login')
const themeOptions: Array<{ id: ThemePreference; label: string }> = [
  { id: 'light', label: '浅色' },
  { id: 'dark', label: '深色' },
  { id: 'system', label: '跟随系统' },
]
const username = ref('')
const password = ref('')
const busy = ref(false)
const error = ref('')

watch(
  mode,
  (next) => {
    document.title = `${next === 'login' ? '登录' : '注册'} · LEA`
  },
  { immediate: true },
)

async function submit() {
  error.value = ''
  busy.value = true
  try {
    if (mode.value === 'register') await auth.register(username.value, password.value)
    else await auth.login(username.value, password.value)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '登录失败，请稍后重试。'
  } finally {
    busy.value = false
  }
}

function switchMode() {
  mode.value = mode.value === 'login' ? 'register' : 'login'
  error.value = ''
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-panel">
      <div class="brand">
        <span class="brand-mark">L</span>
        <span class="brand-copy">
          <strong>LEA</strong>
          <small>饮食与体重</small>
        </span>
      </div>

      <section class="card auth-card stack">
        <div>
          <h1>{{ mode === 'login' ? '登录' : '注册' }}</h1>
          <p class="lede">每人一个账号。登录后，饮食和体重会保存在自己的账号里。</p>
        </div>

        <form class="stack" @submit.prevent="submit">
          <label class="field">
            <span class="field-label">用户名</span>
            <span class="field-control">
              <input v-model="username" name="username" autocomplete="username" maxlength="32" required />
            </span>
          </label>
          <label class="field">
            <span class="field-label">密码</span>
            <span class="field-control">
              <input
                v-model="password"
                name="password"
                type="password"
                :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
                minlength="6"
                maxlength="72"
                required
              />
            </span>
            <span class="field-hint">至少 6 位。可用中文、字母、数字和下划线做用户名。</span>
          </label>
          <p v-if="error" class="auth-error">{{ error }}</p>
          <button class="btn btn-primary btn-block" type="submit" :disabled="busy">
            {{ busy ? '请稍候…' : mode === 'login' ? '登录' : '创建账号' }}
          </button>
        </form>

        <button type="button" class="auth-switch" @click="switchMode">
          {{ mode === 'login' ? '没有账号？去注册' : '已有账号？去登录' }}
        </button>
      </section>

      <div class="chips" role="radiogroup" aria-label="主题">
        <button
          v-for="option in themeOptions"
          :key="option.id"
          type="button"
          class="chip"
          role="radio"
          :aria-checked="theme.preference === option.id"
          :class="{ 'is-selected': theme.preference === option.id }"
          @click="theme.setPreference(option.id)"
        >
          {{ option.label }}
        </button>
      </div>
    </div>
  </div>
</template>
