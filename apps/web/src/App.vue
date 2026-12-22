<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import AppShell from '@/components/layout/AppShell.vue'
import AuthView from '@/views/AuthView.vue'
import { useAuthStore } from '@/stores/auth'
import { clearMemory, installPersistence } from '@/stores/persist'

const auth = useAuthStore()
const booting = ref(true)
const dataReady = ref(false)

watch(
  () => auth.user,
  async (user) => {
    dataReady.value = false
    if (!user) {
      clearMemory()
      return
    }
    await installPersistence()
    dataReady.value = true
  },
)

onMounted(async () => {
  await auth.refresh()
  booting.value = false
})
</script>

<template>
  <div v-if="booting || !auth.ready || (auth.user && !dataReady)" class="auth-page">
    <p class="muted">正在打开…</p>
  </div>
  <AuthView v-else-if="!auth.user" />
  <AppShell v-else />
</template>
