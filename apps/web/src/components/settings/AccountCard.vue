<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { signOut } from '@/stores/persist'
import { useToastStore } from '@/stores/toast'

const auth = useAuthStore()
const toast = useToastStore()
const initial = computed(() => auth.user?.username.slice(0, 1) ?? 'L')

async function logout() {
  try {
    await signOut()
    toast.show('已退出登录')
  } catch (error) {
    toast.show(error instanceof Error ? error.message : '退出失败')
  }
}
</script>

<template>
  <section class="card account-card">
    <span class="account-mark" aria-hidden="true">{{ initial }}</span>
    <div>
      <h2>账号</h2>
      <p class="muted">当前登录 {{ auth.user?.username }}。退出后需要重新登录才能看到这份记录。</p>
    </div>
    <button type="button" class="btn btn-ghost" @click="logout">退出登录</button>
  </section>
</template>
