<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import WeightChart from '@/components/charts/WeightChart.vue'
import ConfirmDialog from '@/components/feedback/ConfirmDialog.vue'
import { formatMonthDay, isISODate, todayISO } from '@/domain/dates'
import { asText, formatNumber, roundTo, weightGapText } from '@/domain/format'
import { LIMITS } from '@/domain/limits'
import { latestWeight, weightsInRange } from '@/domain/stats'
import { useProfileStore } from '@/stores/profile'
import { useToastStore } from '@/stores/toast'
import { useWeightStore } from '@/stores/weights'
import type { WeightEntry } from '@/domain/types'

const profileStore = useProfileStore()
const weightStore = useWeightStore()
const toast = useToastStore()
const today = todayISO()
const range = ref<'30d' | 'all'>('30d')
const pendingDelete = ref<WeightEntry | null>(null)
const profile = computed(() => profileStore.profile)
const points = computed(() => weightsInRange(weightStore.entries, range.value, today))
const rows = computed(() => [...weightStore.entries].reverse())
const latest = computed(() => latestWeight(weightStore.entries))
const currentWeight = computed(() => latest.value?.weightKg ?? profile.value.weightKg)

const form = reactive({
  date: today,
  weight: '',
  bodyFat: '',
  waist: '',
})

function optionalNumber(raw: unknown) {
  const text = asText(raw)
  if (text === '') return undefined
  const value = roundTo(Number(text), 1)
  if (!Number.isFinite(value)) return null
  return value
}

function edit(entry: WeightEntry) {
  form.date = entry.date
  form.weight = String(entry.weightKg)
  form.bodyFat = entry.bodyFatPercent === undefined ? '' : String(entry.bodyFatPercent)
  form.waist = entry.waistCm === undefined ? '' : String(entry.waistCm)
}

function submit() {
  if (!isISODate(form.date) || form.date > today) {
    toast.show('日期不能晚于今天')
    return
  }
  const weightText = asText(form.weight)
  const weight = roundTo(Number(weightText), 1)
  const bodyFat = optionalNumber(form.bodyFat)
  const waist = optionalNumber(form.waist)
  if (weightText === '' || !Number.isFinite(weight) || bodyFat === null || waist === null) {
    toast.show('请填写体重。体脂和腰围可以留空。')
    return
  }
  const result = weightStore.save({
    date: form.date,
    weightKg: weight,
    bodyFatPercent: bodyFat,
    waistCm: waist,
  })
  if (result === 'invalid') {
    toast.show(`体重请填 ${LIMITS.weightKg.min}–${LIMITS.weightKg.max} kg，体脂 ${LIMITS.bodyFat.min}–${LIMITS.bodyFat.max}%，腰围 ${LIMITS.waistCm.min}–${LIMITS.waistCm.max} cm。`)
    return
  }
  toast.show(result === 'updated' ? `已更新 ${formatMonthDay(form.date)} 的记录` : `已记下 ${formatMonthDay(form.date)} 的体重`)
}

function remove() {
  if (!pendingDelete.value) return
  weightStore.remove(pendingDelete.value.id)
  pendingDelete.value = null
  toast.show('已删除这条体重')
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <p class="eyebrow">体重</p>
      <h1>身体记录</h1>
      <p class="lede">
        当前 {{ formatNumber(currentWeight, 1) }} kg，{{ weightGapText(currentWeight, profile.targetWeightKg) }}。
        {{ latest ? '差距按最近一次记录计算。' : '还没有记录，先按设置里的体重计算。' }}
      </p>
    </header>

    <form class="card stack" @submit.prevent="submit">
      <div>
        <h2>记一笔</h2>
        <p class="muted">同一天再次保存会覆盖当天的体重、体脂和腰围。保存最近一天时，会同步到热量计算里的当前体重。</p>
      </div>
      <div class="form-grid cols-4">
        <label class="field">
          <span class="field-label">日期</span>
          <span class="field-control">
            <input v-model="form.date" type="date" :max="today" required />
          </span>
        </label>
        <label class="field">
          <span class="field-label">体重</span>
          <span class="field-control">
            <input v-model="form.weight" type="number" inputmode="decimal" min="30" max="250" step="0.1" required />
            <em>kg</em>
          </span>
        </label>
        <label class="field">
          <span class="field-label">体脂率</span>
          <span class="field-control">
            <input v-model="form.bodyFat" type="number" inputmode="decimal" min="2" max="70" step="0.1" placeholder="可选" />
            <em>%</em>
          </span>
        </label>
        <label class="field">
          <span class="field-label">腰围</span>
          <span class="field-control">
            <input v-model="form.waist" type="number" inputmode="decimal" min="40" max="200" step="0.1" placeholder="可选" />
            <em>cm</em>
          </span>
        </label>
      </div>
      <div class="quick-row">
        <button type="submit" class="btn btn-primary">保存这一天</button>
      </div>
    </form>

    <section class="card">
      <div class="section-title">
        <h2>趋势</h2>
        <div class="seg" role="group" aria-label="图表范围">
          <button type="button" :class="{ 'is-selected': range === '30d' }" @click="range = '30d'">30 天</button>
          <button type="button" :class="{ 'is-selected': range === 'all' }" @click="range = 'all'">全部</button>
        </div>
      </div>
      <WeightChart v-if="points.length" :points="points" :height="280" />
      <p v-else class="empty">这个范围内还没有体重记录。</p>
    </section>

    <section class="card">
      <h2>全部记录</h2>
      <p v-if="rows.length === 0" class="empty">还没有记录。</p>
      <div v-else class="list">
        <article v-for="entry in rows" :key="entry.id" class="list-row">
          <div>
            <strong>{{ formatMonthDay(entry.date) }}</strong>
            <p class="muted">
              {{ formatNumber(entry.weightKg, 1) }} kg
              <template v-if="entry.bodyFatPercent !== undefined"> · 体脂 {{ formatNumber(entry.bodyFatPercent, 1) }}%</template>
              <template v-if="entry.waistCm !== undefined"> · 腰围 {{ formatNumber(entry.waistCm, 1) }} cm</template>
            </p>
          </div>
          <div class="row-side">
            <button type="button" class="btn btn-small btn-ghost" @click="edit(entry)">编辑</button>
            <button type="button" class="btn btn-small btn-ghost" @click="pendingDelete = entry">删除</button>
          </div>
        </article>
      </div>
    </section>

    <ConfirmDialog
      :open="pendingDelete !== null"
      title="删除这条体重？"
      :message="pendingDelete ? `将删除 ${formatMonthDay(pendingDelete.date)} 的 ${formatNumber(pendingDelete.weightKg, 1)} kg。` : ''"
      confirm-label="删除"
      danger
      @cancel="pendingDelete = null"
      @confirm="remove"
    />
  </div>
</template>
