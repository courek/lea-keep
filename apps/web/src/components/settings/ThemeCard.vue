<script setup lang="ts">
import { useThemeStore } from '@/stores/theme'
import type { ThemePreference } from '@/theme'

const theme = useThemeStore()

const options: Array<{ id: ThemePreference; label: string; hint: string }> = [
  { id: 'light', label: '浅色', hint: '一直用现在的浅色玻璃' },
  { id: 'dark', label: '深色', hint: '黑色背景，夜里看不刺眼' },
  { id: 'system', label: '跟随系统', hint: '跟着电脑或手机的外观切换' },
]
</script>

<template>
  <section class="card stack">
    <div>
      <h2>外观</h2>
      <p class="muted">主题只记在这台设备上，换浏览器要重新选一次。</p>
    </div>
    <div class="choice-list" role="radiogroup" aria-label="主题">
      <button
        v-for="option in options"
        :key="option.id"
        type="button"
        class="choice"
        role="radio"
        :aria-checked="theme.preference === option.id"
        :class="{ 'is-selected': theme.preference === option.id }"
        @click="theme.setPreference(option.id)"
      >
        <span class="choice-label">{{ option.label }}</span>
        <span class="choice-hint">{{ option.hint }}</span>
      </button>
    </div>
  </section>
</template>
