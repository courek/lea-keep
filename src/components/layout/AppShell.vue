<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import AppIcon from './AppIcon.vue'

const route = useRoute()
const toast = useToastStore()
const title = computed(() => (typeof route.meta.title === 'string' ? route.meta.title : 'LEA'))

const items = [
  { to: '/', label: '仪表盘', short: '首页', icon: 'dashboard' },
  { to: '/plan', label: '计算', short: '计算', icon: 'plan' },
  { to: '/diet', label: '记录饮食', short: '饮食', icon: 'diet' },
  { to: '/weight', label: '体重记录', short: '体重', icon: 'weight' },
  { to: '/settings', label: '设置', short: '设置', icon: 'settings' },
] as const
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
      <p class="sidebar-foot">数据只留在这台浏览器里，不会上传。</p>
    </aside>

    <div>
      <header class="topbar">
        <span class="brand-mark brand-mark-sm">L</span>
        <strong>{{ title }}</strong>
      </header>
      <main class="content">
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
