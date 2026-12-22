<script setup lang="ts">
import { computed } from 'vue'
import { ACTIVITY_FACTOR, GOAL_LABEL } from '@/domain/constants'
import { formatAdjustment, formatNumber, roundTo } from '@/domain/format'
import { useProfileStore } from '@/stores/profile'

const profileStore = useProfileStore()
const profile = computed(() => profileStore.profile)
const plan = computed(() => profileStore.plan)

function grams(value: number) {
  const rounded = roundTo(value, 1)
  return Number.isInteger(rounded) ? formatNumber(rounded, 0) : formatNumber(rounded, 1)
}
</script>

<template>
  <section class="card hero">
    <p class="eyebrow">{{ GOAL_LABEL[profile.goal] }} · 每日目标</p>
    <p class="hero-num num is-goal">{{ formatNumber(plan.calorieTarget) }}<small> 千卡</small></p>
    <p v-if="!plan.hitCalorieFloor" class="equation">
      消耗 {{ formatNumber(plan.tdee) }} {{ formatAdjustment(profile.calorieAdjustment) }} = {{ formatNumber(plan.calorieTarget) }} 千卡
    </p>
    <div class="summary-grid">
      <div>
        <span>基础代谢 BMR</span>
        <strong>{{ formatNumber(plan.bmr) }}</strong>
      </div>
      <div>
        <span>行为代谢</span>
        <strong>{{ formatNumber(plan.tdee - plan.bmr) }}</strong>
      </div>
      <div>
        <span>每天消耗</span>
        <strong>{{ formatNumber(plan.tdee) }}</strong>
      </div>
      <div>
        <span>活跃度</span>
        <strong>{{ ACTIVITY_FACTOR[profile.activity] }}</strong>
      </div>
    </div>
    <div class="macro-tiles">
      <div class="macro-tile" data-tone="protein">
        <span>蛋白质</span>
        <strong>{{ grams(plan.macros.protein) }}<small> g</small></strong>
        <small>{{ formatNumber(plan.macros.proteinKcal) }} 千卡</small>
      </div>
      <div class="macro-tile" data-tone="carb">
        <span>碳水</span>
        <strong>{{ grams(plan.macros.carb) }}<small> g</small></strong>
        <small>{{ formatNumber(plan.macros.carbKcal) }} 千卡</small>
      </div>
      <div class="macro-tile" data-tone="fat">
        <span>脂肪</span>
        <strong>{{ grams(plan.macros.fat) }}<small> g</small></strong>
        <small>{{ formatNumber(plan.macros.fatKcal) }} 千卡</small>
      </div>
    </div>
    <p v-for="warning in plan.warnings" :key="warning" class="warning">{{ warning }}</p>
    <slot />
  </section>
</template>
