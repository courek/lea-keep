<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { signOut } from '@/stores/persist'
import { useToastStore } from '@/stores/toast'
import LocalImportBanner from '@/components/feedback/LocalImportBanner.vue'
import AppIcon from './AppIcon.vue'

const route = useRoute()
const auth = useAuthStore()
const toast = useToastStore()
const title = computed(() => (typeof route.meta.title === 'string' ? route.meta.title : 'LEA'))
const initial = computed(() => auth.user?.username.slice(0, 1) ?? 'L')

const items = [
  { to: '/', label: '仪表盘', short: '首页', icon: 'dashboard' },
  { to: '/plan', label: '计算', short: '计算', icon: 'plan' },
  { to: '/diet', label: '记录饮食', short: '饮食', icon: 'diet' },
  { to: '/weight', label: '体重记录', short: '体重', icon: 'weight' },
  { to: '/settings', label: '设置', short: '设置', icon: 'settings' },
] as const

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
  <div class="shell">
    <aside class="sidebar">
      <RouterLink class="brand" to="/">
        <span class="brand-mark">L</span>
        <span class="brand-copy">
          <strong>LEA</strong>
          <small>饮食与体重</small>
        </span>
      </RouterLink>
      <nav class="nav" aria-label="页面">
        <RouterLink
          v-for="item in items"
          :key="item.to"
          v-slot="{ href, navigate, isExactActive }"
          :to="item.to"
          custom
        >
          <a
            :href="href"
            class="nav-link"
            :class="{ 'is-active': isExactActive }"
            :aria-current="isExactActive ? 'page' : undefined"
            @click="navigate"
          >
            <AppIcon :name="item.icon" />
            {{ item.label }}
          </a>
        </RouterLink>
      </nav>
      <div class="account-chip">
        <span class="account-mark" aria-hidden="true">{{ initial }}</span>
        <span class="account-copy">
          <strong>{{ auth.user?.username }}</strong>
          <small>当前账号</small>
        </span>
        <button type="button" class="btn btn-ghost btn-small" @click="logout">退出</button>
      </div>
    </aside>

    <div>
      <header class="topbar">
        <span class="brand-mark brand-mark-sm">L</span>
        <strong class="topbar-title">{{ title }}</strong>
        <div class="topbar-account">
          <span class="account-mark account-mark-sm" aria-hidden="true">{{ initial }}</span>
          <span class="topbar-name">{{ auth.user?.username }}</span>
          <button type="button" class="btn btn-ghost btn-small" @click="logout">退出</button>
        </div>
      </header>
      <main class="content">
        <LocalImportBanner />
        <RouterView />
      </main>
    </div>

    <nav class="tabbar" aria-label="页面">
      <RouterLink
        v-for="item in items"
        :key="item.to"
        v-slot="{ href, navigate, isExactActive }"
        :to="item.to"
        custom
      >
        <a
          :href="href"
          :class="{ 'is-active': isExactActive }"
          :aria-current="isExactActive ? 'page' : undefined"
          @click="navigate"
        >
          <AppIcon :name="item.icon" />
          {{ item.short }}
        </a>
      </RouterLink>
    </nav>

    <div v-if="toast.text" class="toast" role="status">{{ toast.text }}</div>
  </div>
</template>
