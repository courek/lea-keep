<script setup lang="ts">
import { computed } from 'vue'
import { KCAL_PER_GRAM } from '@/domain/constants'
import { formatNumber, percent, roundTo } from '@/domain/format'
import type { NutrientTotals } from '@/domain/types'

type MeterKey = 'kcal' | 'protein' | 'carb' | 'fat'
type MeterMode = 'goal' | 'cap' | 'note'

const props = withDefaults(
  defineProps<{
    totals: NutrientTotals
    targets: NutrientTotals
    items?: MeterKey[]
    modes?: Partial<Record<MeterKey, MeterMode>>
  }>(),
  {
    items: () => ['kcal', 'protein', 'carb', 'fat'],
    modes: () => ({ kcal: 'cap', protein: 'goal', carb: 'goal', fat: 'goal' }),
  },
)

const rows = computed(() => {
  const meta = {
    kcal: { label: '热量', unit: '千卡', tone: 'kcal', digits: 0 },
    protein: { label: '蛋白质', unit: 'g', tone: 'protein', digits: 1 },
    carb: { label: '碳水', unit: 'g', tone: 'carb', digits: 1 },
    fat: { label: '脂肪', unit: 'g', tone: 'fat', digits: 1 },
  } as const

  return props.items.map((key) => {
    const eaten = props.totals[key]
    const target = props.targets[key]
    const mode = props.modes[key] ?? 'goal'
    const converted = key === 'kcal' ? eaten : eaten * KCAL_PER_GRAM[key]
    const ratio = mode === 'note' ? percent(converted, props.totals.kcal) : percent(eaten, target)
    return {
      key,
      ...meta[key],
      eaten,
      target,
      mode,
      converted,
      over: mode !== 'note' && target > 0 && eaten > target + 0.05,
      width: `${Math.min(100, ratio)}%`,
      ratio,
    }
  })
})

function amount(value: number, digits: number) {
  if (digits === 0) return formatNumber(roundTo(value, 0), 0)
  const rounded = roundTo(value, 1)
  return Number.isInteger(rounded) ? formatNumber(rounded, 0) : formatNumber(rounded, 1)
}
</script>

<template>
  <div class="meters">
    <div
      v-for="row in rows"
      :key="row.key"
      class="meter"
      :class="{ 'is-over': row.over }"
      :data-tone="row.tone"
      role="meter"
      :aria-label="row.label"
      :aria-valuemin="0"
      :aria-valuemax="row.target"
      :aria-valuenow="row.eaten"
    >
      <div class="meter-top">
        <span>{{ row.label }}</span>
        <span v-if="row.mode === 'note'">{{ amount(row.eaten, row.digits) }} {{ row.unit }} · {{ amount(row.converted, 0) }} 千卡 · 占 {{ row.ratio }}%</span>
        <span v-else-if="row.mode === 'cap'">{{ amount(row.eaten, row.digits) }} / 最多 {{ amount(row.target, row.digits) }} {{ row.unit }} · {{ row.ratio }}%</span>
        <span v-else>{{ amount(row.eaten, row.digits) }} / {{ amount(row.target, row.digits) }} {{ row.unit }} · {{ row.ratio }}%</span>
      </div>
      <div class="meter-track">
        <div class="meter-fill" :style="{ width: row.width }"></div>
      </div>
    </div>
  </div>
</template>
