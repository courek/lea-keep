<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import WeightChart from '@/components/charts/WeightChart.vue'
import SampleBanner from '@/components/feedback/SampleBanner.vue'
import MacroMeters from '@/components/nutrition/MacroMeters.vue'
import { dayFollow, effectiveMeals } from '@/domain/dayRecord'
import { mealLabel } from '@/domain/schedule'
import { formatMonthDay, formatWeekday, lastNDays, todayISO } from '@/domain/dates'
import { formatNumber, formatSignedKg, greetingForHour, percent, remainingText, weightGapText } from '@/domain/format'
import { averageLoggedCalories, buildWeekSummary, latestWeight, sumNutrients, weightsInRange } from '@/domain/stats'
import { useDayStore } from '@/stores/days'
import { useMealStore } from '@/stores/meals'
import { usePlanStore } from '@/stores/plans'
import { useProfileStore } from '@/stores/profile'
import { useWeightStore } from '@/stores/weights'

const profileStore = useProfileStore()
const mealStore = useMealStore()
const planStore = usePlanStore()
const dayStore = useDayStore()
const weightStore = useWeightStore()
const today = todayISO()
const range = ref<'30d' | 'all'>('30d')

const profile = computed(() => profileStore.profile)
const plan = computed(() => profileStore.plan)
const todayMeals = computed(() => effectiveMeals({
  date: today,
  today,
  meals: mealStore.entries,
  plans: planStore.entries,
  freeDays: dayStore.freeDays,
  customDays: dayStore.customDays,
}))
const followToday = computed(() => dayFollow({
  date: today,
  today,
  meals: mealStore.entries,
  plans: planStore.entries,
  freeDays: dayStore.freeDays,
  customDays: dayStore.customDays,
}))
const freeToday = computed(() => dayStore.isFree(today))
const countedToday = computed(() => (freeToday.value ? [] : todayMeals.value))
const totals = computed(() => sumNutrients(countedToday.value))
const targets = computed(() => ({
  kcal: plan.value.calorieTarget,
  protein: plan.value.macros.protein,
  carb: plan.value.macros.carb,
  fat: plan.value.macros.fat,
}))
const week = computed(() =>
  buildWeekSummary({
    today,
    meals: mealStore.entries,
    weights: weightStore.entries,
    proteinTarget: plan.value.macros.protein,
    freeDays: dayStore.freeDays,
    plans: planStore.entries,
    customDays: dayStore.customDays,
  }),
)
const recent = computed(() => averageLoggedCalories(mealStore.entries, lastNDays(7, today), dayStore.freeDays, {
  plans: planStore.entries,
  customDays: dayStore.customDays,
  today,
}))
const points = computed(() => weightsInRange(weightStore.entries, range.value, today))
const latest = computed(() => latestWeight(weightStore.entries))
const currentWeight = computed(() => latest.value?.weightKg ?? profile.value.weightKg)
const greeting = greetingForHour(new Date().getHours())
</script>

<template>
  <div class="page">
    <header class="page-head">
      <p class="eyebrow">{{ formatMonthDay(today) }} · {{ formatWeekday(today) }}</p>
      <h1>{{ greeting }}</h1>
      <p class="lede">
        {{ freeToday ? '今天不记。' : todayMeals.length ? remainingText(totals.kcal, plan.calorieTarget) : '今天还没有饮食记录。记下一餐后，这里会显示少吃了多少。' }}
      </p>
    </header>

    <SampleBanner mode="link" />

    <div class="quick-row">
      <RouterLink class="btn btn-primary" to="/diet">记一餐</RouterLink>
      <RouterLink class="btn btn-ghost" to="/weight">记体重</RouterLink>
    </div>

    <div class="dash-grid">
      <section class="card hero">
        <div class="hero-top">
          <div>
            <p class="eyebrow">今日热量</p>
            <p v-if="freeToday" class="hero-num">不记</p>
            <p v-else class="hero-num num">{{ formatNumber(totals.kcal) }}<span> / {{ formatNumber(plan.calorieTarget) }}</span></p>
          </div>
          <div
            v-if="!freeToday"
            class="hero-ring"
            :style="{ '--progress': Math.min(100, percent(totals.kcal, plan.calorieTarget)) }"
          >
            <span>{{ percent(totals.kcal, plan.calorieTarget) }}%</span>
          </div>
        </div>
        <MacroMeters v-if="!freeToday" :totals="totals" :targets="targets" />
      </section>

      <section class="card">
        <h2>今天和近况</h2>
        <div class="stat-row">
          <div>
            <span class="stat-label">蛋白质完成</span>
            <p class="muted">目标 {{ formatNumber(plan.macros.protein, 0) }} g</p>
          </div>
          <strong>{{ freeToday ? '不记' : `${percent(totals.protein, plan.macros.protein)}%` }}</strong>
        </div>
        <div class="stat-row">
          <div>
            <span class="stat-label">近 7 天平均热量</span>
            <p class="muted">按有记录的 {{ recent.loggedDays }} 天，放纵日不算</p>
          </div>
          <strong>{{ recent.average === null ? '—' : formatNumber(recent.average) }}</strong>
        </div>
        <div class="stat-row">
          <div>
            <span class="stat-label">{{ latest ? '最近体重' : '设置中的体重' }}</span>
            <p class="muted">{{ weightGapText(currentWeight, profile.targetWeightKg) }}</p>
          </div>
          <strong>{{ formatNumber(currentWeight, 1) }}</strong>
        </div>
      </section>

      <section class="card span-2">
        <div class="section-title">
          <h2>体重趋势</h2>
          <div class="seg" role="group" aria-label="图表范围">
            <button type="button" :class="{ 'is-selected': range === '30d' }" @click="range = '30d'">30 天</button>
            <button type="button" :class="{ 'is-selected': range === 'all' }" @click="range = 'all'">全部</button>
          </div>
        </div>
        <WeightChart v-if="points.length" :points="points" />
        <p v-else class="empty">还没有体重记录。记下一笔后，这里会画出变化。</p>
      </section>
    </div>

    <div class="dash-bottom">
      <section class="card stack">
        <div>
          <h2>本周小结</h2>
          <p class="muted">{{ formatMonthDay(week.start) }} – {{ formatMonthDay(week.end) }} · 蛋白质按当前目标</p>
        </div>
        <div class="stat-row">
          <span class="stat-label">记录天数</span>
          <strong>{{ week.loggedDays }}</strong>
        </div>
        <div class="stat-row">
          <span class="stat-label">放纵</span>
          <strong>{{ week.freeDayCount }} 天</strong>
        </div>
        <div class="stat-row">
          <span class="stat-label">平均热量</span>
          <strong>{{ week.averageKcal === null ? '—' : formatNumber(week.averageKcal) }}</strong>
        </div>
        <div class="stat-row">
          <span class="stat-label">蛋白质达标</span>
          <strong>{{ week.proteinHitDays }} 天</strong>
        </div>
        <div class="stat-row">
          <span class="stat-label">体重变化</span>
          <strong>{{ week.weightDeltaKg === null ? '—' : formatSignedKg(week.weightDeltaKg) }}</strong>
        </div>
      </section>

      <section class="card stack">
        <div class="section-title">
          <h2>{{ followToday === 'plan' ? '今天按计划' : '今天吃了什么' }}</h2>
          <RouterLink class="btn btn-small btn-ghost" to="/diet">全部记录</RouterLink>
        </div>
        <p v-if="freeToday" class="empty">今天不记。</p>
        <p v-else-if="todayMeals.length === 0" class="empty">今天还是空的。</p>
        <div v-else class="list">
          <div v-for="meal in todayMeals" :key="meal.id" class="food-line">
            <span>{{ mealLabel(meal.meal, profile.mainMealCount) }} · {{ meal.name }}</span>
            <span>{{ formatNumber(meal.kcal) }} 千卡</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
