<script setup lang="ts">
import { computed } from 'vue'
import { ACTIVITY_FACTOR, ACTIVITY_OPTIONS, ADJUSTMENT_CHIPS, GOAL_OPTIONS } from '@/domain/constants'
import { formatAdjustment, roundTo } from '@/domain/format'
import { LIMITS } from '@/domain/limits'
import { useProfileStore } from '@/stores/profile'
import { useToastStore } from '@/stores/toast'
import type { Goal } from '@/domain/types'

const profileStore = useProfileStore()
const toast = useToastStore()
const profile = computed(() => profileStore.profile)

const adjustmentHint = computed(() => {
  if (profile.value.goal === 'cut') return '减脂少吃 300 或 500。训练状态好用 500，恢复吃力就用 300。'
  if (profile.value.goal === 'bulk') return '增肌多吃 100 到 150 千卡。'
  return '维持填 0，吃到和每天消耗一样。'
})

function commitInt(event: Event, current: number, min: number, max: number, message: string, apply: (value: number) => void) {
  const input = event.target as HTMLInputElement
  if (input.value.trim() === '') {
    input.value = String(current)
    return
  }
  const value = Number(input.value)
  if (!Number.isInteger(value) || value < min || value > max) {
    input.value = String(current)
    toast.show(message)
    return
  }
  apply(value)
}

function commitDecimal(
  event: Event,
  current: number,
  min: number,
  max: number,
  digits: number,
  message: string,
  apply: (value: number) => void,
) {
  const input = event.target as HTMLInputElement
  if (input.value.trim() === '') {
    input.value = String(current)
    return
  }
  const value = roundTo(Number(input.value), digits)
  if (!Number.isFinite(value) || value < min || value > max) {
    input.value = String(current)
    toast.show(message)
    return
  }
  apply(value)
}

function onAge(event: Event) {
  commitInt(event, profile.value.age, LIMITS.age.min, LIMITS.age.max, '年龄请填 15–80 的整数', (age) => profileStore.patch({ age }))
}

function onHeight(event: Event) {
  commitInt(event, profile.value.heightCm, LIMITS.heightCm.min, LIMITS.heightCm.max, '身高请填 120–230 cm', (heightCm) => {
    profileStore.patch({ heightCm })
  })
}

function onWeight(event: Event) {
  commitDecimal(event, profile.value.weightKg, LIMITS.weightKg.min, LIMITS.weightKg.max, 1, '体重请填 30–250 kg', (weightKg) => {
    profileStore.patch({ weightKg })
  })
}

function onBodyFat(event: Event) {
  commitDecimal(
    event,
    profile.value.bodyFatPercent,
    LIMITS.bodyFat.min,
    LIMITS.bodyFat.max,
    1,
    '体脂率请填 2–70',
    (bodyFatPercent) => profileStore.patch({ bodyFatPercent }),
  )
}

function onTarget(event: Event) {
  commitDecimal(
    event,
    profile.value.targetWeightKg,
    LIMITS.weightKg.min,
    LIMITS.weightKg.max,
    1,
    '目标体重请填 30–250 kg',
    (targetWeightKg) => profileStore.patch({ targetWeightKg }),
  )
}

function onAdjustment(event: Event) {
  commitInt(
    event,
    profile.value.calorieAdjustment,
    LIMITS.calorieAdjustment.min,
    LIMITS.calorieAdjustment.max,
    '热量调整请填 -1500 到 1500 的整数',
    (calorieAdjustment) => profileStore.patch({ calorieAdjustment }),
  )
}

function setGoal(goal: Goal) {
  profileStore.patch({ goal })
}
</script>

<template>
  <form class="card stack" @submit.prevent>
    <div>
      <h2>身体与目标</h2>
      <p class="muted">改完会自动保存。体重记到「体重记录」里的最近一天时，这里也会跟着更新。</p>
    </div>

    <div class="field">
      <span class="field-label">性别</span>
      <div class="quick-row">
        <button type="button" class="chip" :class="{ 'is-selected': profile.gender === 'male' }" @click="profileStore.patch({ gender: 'male' })">男</button>
        <button type="button" class="chip" :class="{ 'is-selected': profile.gender === 'female' }" @click="profileStore.patch({ gender: 'female' })">女</button>
      </div>
    </div>

    <div class="form-grid cols-4">
      <label class="field">
        <span class="field-label">年龄</span>
        <span class="field-control">
          <input :value="profile.age" type="number" inputmode="numeric" min="15" max="80" step="1" @change="onAge" />
          <em>岁</em>
        </span>
      </label>
      <label class="field">
        <span class="field-label">身高</span>
        <span class="field-control">
          <input :value="profile.heightCm" type="number" inputmode="decimal" min="120" max="230" step="1" @change="onHeight" />
          <em>cm</em>
        </span>
      </label>
      <label class="field">
        <span class="field-label">当前体重</span>
        <span class="field-control">
          <input :value="profile.weightKg" type="number" inputmode="decimal" min="30" max="250" step="0.1" @change="onWeight" />
          <em>kg</em>
        </span>
      </label>
      <label class="field">
        <span class="field-label">体脂率</span>
        <span class="field-control">
          <input :value="profile.bodyFatPercent" type="number" inputmode="decimal" min="2" max="70" step="0.1" @change="onBodyFat" />
          <em>%</em>
        </span>
      </label>
      <label class="field">
        <span class="field-label">目标体重</span>
        <span class="field-control">
          <input :value="profile.targetWeightKg" type="number" inputmode="decimal" min="30" max="250" step="0.1" @change="onTarget" />
          <em>kg</em>
        </span>
      </label>
    </div>

    <div class="field">
      <span class="field-label">目标</span>
      <div class="preset-grid">
        <button
          v-for="item in GOAL_OPTIONS"
          :key="item.id"
          type="button"
          class="preset"
          :class="{ 'is-selected': profile.goal === item.id }"
          :aria-pressed="profile.goal === item.id"
          @click="setGoal(item.id)"
        >
          <strong>{{ item.label }}</strong>
          <span class="muted">{{ item.hint }}</span>
        </button>
      </div>
    </div>

    <label class="field">
      <span class="field-label">每天比消耗多或少</span>
      <span class="field-control">
        <input
          :value="profile.calorieAdjustment"
          type="number"
          inputmode="numeric"
          min="-1500"
          max="1500"
          step="50"
          @change="onAdjustment"
        />
        <em>千卡</em>
      </span>
      <span class="field-hint">{{ adjustmentHint }} 负数表示少吃。</span>
      <span class="chips">
        <button
          v-for="value in ADJUSTMENT_CHIPS"
          :key="value"
          type="button"
          class="chip"
          :class="{ 'is-selected': profile.calorieAdjustment === value }"
          @click="profileStore.patch({ calorieAdjustment: value })"
        >
          {{ formatAdjustment(value) }}
        </button>
      </span>
    </label>

    <div class="field">
      <span class="field-label">活动水平</span>
      <div class="choice-list">
        <button
          v-for="item in ACTIVITY_OPTIONS"
          :key="item.id"
          type="button"
          class="choice"
          :class="{ 'is-selected': profile.activity === item.id }"
          :aria-pressed="profile.activity === item.id"
          @click="profileStore.patch({ activity: item.id })"
        >
          <span class="choice-label">{{ item.label }}</span>
          <span class="choice-meta">{{ ACTIVITY_FACTOR[item.id] }}</span>
          <span class="choice-hint">{{ item.hint }}</span>
        </button>
      </div>
    </div>
  </form>
</template>
