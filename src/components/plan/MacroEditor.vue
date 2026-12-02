<script setup lang="ts">
import { computed } from 'vue'
import { MACRO_PRESETS } from '@/domain/constants'
import { formatNumber, roundTo } from '@/domain/format'
import { LIMITS } from '@/domain/limits'
import { useProfileStore } from '@/stores/profile'

const profileStore = useProfileStore()
const profile = computed(() => profileStore.profile)
const plan = computed(() => profileStore.plan)

function choose(key: string) {
  if (key === 'balanced' || key === 'highProtein' || key === 'lowCarb') {
    profileStore.applyPreset(key)
  }
}

function grams(value: number) {
  const rounded = roundTo(value, 1)
  return Number.isInteger(rounded) ? formatNumber(rounded, 0) : formatNumber(rounded, 1)
}

function onProtein(event: Event) {
  profileStore.setMacros({ proteinGPerKg: roundTo(Number((event.target as HTMLInputElement).value), 1) })
}

</script>

<template>
  <section class="card stack">
    <div>
      <h2>营养比例</h2>
      <p class="muted">想留住肌肉，蛋白质用 2 到 2.5 克，建议 2.5。脂肪固定每公斤 0.8 克。剩下的热量给主食。</p>
    </div>

    <div class="preset-grid">
      <button
        v-for="(item, key) in MACRO_PRESETS"
        :key="key"
        type="button"
        class="preset"
        :class="{ 'is-selected': profile.macroPreset === key }"
        :aria-pressed="profile.macroPreset === key"
        @click="choose(String(key))"
      >
        <strong>{{ item.label }}</strong>
        <span class="muted">{{ item.hint }}</span>
      </button>
    </div>
    <p v-if="profile.macroPreset === 'custom'" class="muted">当前是自定义比例。</p>

    <label class="slider-block">
      <span class="slider-head">
        <span>蛋白质</span>
        <b>{{ formatNumber(profile.proteinGPerKg, 1) }} g/kg</b>
      </span>
      <input
        :value="profile.proteinGPerKg"
        type="range"
        :min="LIMITS.proteinGPerKg.min"
        :max="LIMITS.proteinGPerKg.max"
        step="0.1"
        @input="onProtein"
      />
    </label>

    <p class="muted">
      蛋白质 {{ grams(plan.macros.protein) }} 克，脂肪 {{ grams(plan.macros.fat) }} 克，碳水 {{ grams(plan.macros.carb) }} 克。
    </p>
  </section>
</template>
