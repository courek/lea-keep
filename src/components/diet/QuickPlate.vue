<script setup lang="ts">
import { ref, watch } from 'vue'
import { MEAL_LABEL, MEAL_ORDER } from '@/domain/constants'
import { formatNumber, roundTo } from '@/domain/format'
import { loggedFromPlate, PRESET_PLATES, resolvePreset, rollPlate, type ResolvedPlate } from '@/domain/foods/plates'
import { TIER_LABEL } from '@/domain/foods/types'
import type { LoggedFood } from '@/domain/foods/portions'
import type { MealType } from '@/domain/types'

const meal = defineModel<MealType>('meal', { required: true })
const emit = defineEmits<{ log: [items: LoggedFood[]] }>()

function fresh(): ResolvedPlate {
  if (meal.value === 'snack') return rollPlate({ kind: 'snack' })
  return resolvePreset(PRESET_PLATES[0])
}

const current = ref<ResolvedPlate>(fresh())

watch(meal, (next, previous) => {
  if ((next === 'snack') !== (previous === 'snack')) current.value = fresh()
})

function shuffle() {
  current.value = rollPlate({
    kind: meal.value === 'snack' ? 'snack' : 'meal',
    excludeKey: current.value.key,
  })
}

function apply(id: string) {
  const preset = PRESET_PLATES.find((item) => item.id === id)
  if (preset) current.value = resolvePreset(preset)
}

function grams(value: number) {
  const rounded = roundTo(value, 1)
  return Number.isInteger(rounded) ? formatNumber(rounded, 0) : formatNumber(rounded, 1)
}
</script>

<template>
  <section class="card stack">
    <div class="section-title">
      <h2>{{ meal === 'snack' ? '零食就这一份' : '这餐可以这样吃' }}</h2>
      <button type="button" class="btn btn-small btn-ghost" @click="shuffle">换一换</button>
    </div>
    <div class="quick-row" role="group" aria-label="记到哪一餐">
      <button
        v-for="item in MEAL_ORDER"
        :key="item"
        type="button"
        class="chip"
        :class="{ 'is-selected': meal === item }"
        @click="meal = item"
      >
        {{ MEAL_LABEL[item] }}
      </button>
    </div>
    <p v-if="meal !== 'snack'" class="muted">蛋白质、青菜、主食各一样。炒菜的油不在这盘里，到下面「油」里点一汤匙。</p>
    <p v-else class="muted">按常见的一小份来换。奶茶不固定，包装上有表就用包装上的数。</p>
    <div v-if="meal !== 'snack'" class="quick-row">
      <button
        v-for="preset in PRESET_PLATES"
        :key="preset.id"
        type="button"
        class="chip"
        :class="{ 'is-selected': current.presetId === preset.id }"
        @click="apply(preset.id)"
      >
        {{ preset.title }}
      </button>
    </div>
    <div class="plate-list">
      <article v-for="line in current.lines" :key="`${line.foodId}-${line.grams}`" class="plate-item">
        <div>
          <div class="plate-name">
            <strong>{{ line.name }}</strong>
            <span class="tier" :class="`tier-${line.tier}`">{{ TIER_LABEL[line.tier] }}</span>
          </div>
          <p class="muted">{{ line.portionLabel }} {{ line.grams }}{{ line.unit }} · {{ line.hint }}</p>
        </div>
        <span class="plate-kcal">{{ formatNumber(line.totals.kcal) }}</span>
      </article>
    </div>
    <p class="plate-sum">
      一共 {{ formatNumber(current.totals.kcal) }} 千卡 · 蛋白质 {{ grams(current.totals.protein) }} g · 碳水 {{ grams(current.totals.carb) }} g · 脂肪 {{ grams(current.totals.fat) }} g
    </p>
    <button type="button" class="btn btn-primary btn-block" @click="emit('log', loggedFromPlate(current))">记到这餐</button>
    <p class="muted">家用参考，熟的按熟重。包装上有营养表时以包装为准。</p>
  </section>
</template>
