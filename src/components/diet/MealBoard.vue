<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import FoodShelf from '@/components/diet/FoodShelf.vue'
import PlateBuilder from '@/components/diet/PlateBuilder.vue'
import { formatNumber, roundTo } from '@/domain/format'
import { matchLoggedName } from '@/domain/foods/catalog'
import type { LoggedFood } from '@/domain/foods/portions'
import { slotBudgets, type SlotBudget } from '@/domain/schedule'
import { oversByMeal, sumNutrients } from '@/domain/stats'
import type { MainMealCount, MealEntry, MealType, NutrientTotals } from '@/domain/types'

const props = defineProps<{
  meals: MealEntry[]
  slots: Array<{ meal: MealType; label: string }>
  targets: NutrientTotals
  count: MainMealCount
  picking?: boolean
}>()
const emit = defineEmits<{
  add: [meal: MealType, item: LoggedFood]
  update: [entry: MealEntry, item: LoggedFood]
  snack: [item: LoggedFood]
  remove: [meal: MealEntry]
}>()

const ADD_LABEL = { protein: '加肉', staple: '加主食', vegetable: '加青菜' } as const
type AddGroup = keyof typeof ADD_LABEL

const openMeal = ref<MealType | null>(null)
const openKind = ref<AddGroup | 'snack' | null>(null)
const editing = ref<MealEntry | null>(null)
const cancelRef = ref<HTMLButtonElement | null>(null)

const overs = computed(() => oversByMeal(props.meals, props.targets, props.count))
const budgets = computed(() =>
  slotBudgets(
    props.meals,
    props.targets.kcal,
    props.slots.filter((slot) => slot.meal !== 'snack').map((slot) => slot.meal),
  ),
)
const groups = computed(() =>
  props.slots.map((slot) => {
    const items = props.meals.filter((item) => item.meal === slot.meal)
    return { ...slot, items, total: sumNutrients(items), overs: overs.value[slot.meal] ?? [] }
  }),
)
const openGroup = computed(() => groups.value.find((group) => group.meal === openMeal.value) ?? null)

function allowance(meal: MealType) {
  const row = budgets.value[meal]
  if (!row) return 0
  if (row.suggest !== null) return Math.max(0, row.suggest)
  if (row.laterOpen > 0 && row.left !== null) return Math.max(0, Math.round(row.left / row.laterOpen))
  return Math.max(0, row.left ?? 0)
}

function budgetLine(meal: MealType, budget: SlotBudget | undefined) {
  if (meal === 'snack') {
    const used = Math.round(props.meals.filter((item) => item.meal === 'snack').reduce((sum, item) => sum + item.kcal, 0))
    return used > 0 ? `用了 ${formatNumber(used)} 千卡` : ''
  }
  if (!budget) return ''
  if (budget.used > 0 && budget.laterOpen > 0 && budget.left !== null && budget.left > 0) {
    return `用了 ${formatNumber(budget.used)} 千卡，最多还剩 ${formatNumber(budget.left)}`
  }
  if (budget.used > 0) return `用了 ${formatNumber(budget.used)} 千卡`
  if ((budget.suggest ?? 0) > 0) return `最多大约 ${formatNumber(budget.suggest ?? 0)} 千卡`
  return '今天的热量已经用完'
}

function grams(value: number) {
  const rounded = roundTo(value, 1)
  return Number.isInteger(rounded) ? formatNumber(rounded, 0) : formatNumber(rounded, 1)
}

function macroLine(item: MealEntry) {
  const parts = [
    item.protein > 0 ? `蛋白 ${grams(item.protein)}` : '',
    item.carb > 0 ? `碳水 ${grams(item.carb)}` : '',
    item.fat > 0 ? `脂肪 ${grams(item.fat)}` : '',
  ].filter(Boolean)
  return parts.join(' · ')
}

function openAdd(meal: MealType, kind: AddGroup | 'snack') {
  editing.value = null
  openMeal.value = meal
  openKind.value = kind
}

function openEdit(item: MealEntry) {
  const hit = matchLoggedName(item.name)
  if (!hit || hit.group === 'oil' || hit.group === 'snack') return
  editing.value = item
  openMeal.value = item.meal
  openKind.value = hit.group
}

function close() {
  openMeal.value = null
  openKind.value = null
  editing.value = null
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && openMeal.value) close()
}

watch(openMeal, (meal) => {
  document.body.style.overflow = meal ? 'hidden' : ''
  if (meal) requestAnimationFrame(() => cancelRef.value?.focus())
})

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})

function saveItem(item: LoggedFood) {
  const meal = openMeal.value
  if (!meal) return
  if (editing.value) emit('update', editing.value, item)
  else emit('add', meal, item)
  close()
}

const editSeed = computed(() => {
  if (!editing.value) return undefined
  const hit = matchLoggedName(editing.value.name)
  if (!hit || hit.group === 'oil' || hit.group === 'snack') return undefined
  return { foodId: hit.id, grams: hit.grams }
})

function roomFor(meal: MealType) {
  const base = allowance(meal)
  return editing.value?.meal === meal ? base + editing.value.kcal : base
}

function saveSnack(item: LoggedFood) {
  emit('snack', item)
  close()
}
</script>

<template>
  <div class="meal-board">
    <section v-for="group in groups" :key="group.meal" class="meal-group" :class="{ 'is-over': group.overs.length }">
      <header class="meal-head">
        <div class="meal-title">
          <h2>{{ group.label }}</h2>
          <span v-if="group.overs.length" class="meal-over">{{ group.overs.join(' · ') }}</span>
        </div>
        <span v-if="group.items.length" class="muted">{{ formatNumber(group.total.kcal) }} 千卡</span>
      </header>
      <p v-if="budgetLine(group.meal, budgets[group.meal])" class="meal-budget">{{ budgetLine(group.meal, budgets[group.meal]) }}</p>
      <p v-if="group.items.length === 0" class="meal-empty">还没有</p>
      <div v-else>
        <article v-for="item in group.items" :key="item.id" class="meal-line">
          <strong>{{ item.name }}</strong>
          <span class="meal-kcal">{{ formatNumber(item.kcal) }}</span>
          <span>
            <button v-if="matchLoggedName(item.name)" type="button" class="text-btn" @click="openEdit(item)">修改</button>
            <button type="button" class="text-btn" @click="emit('remove', item)">删除</button>
          </span>
          <span v-if="macroLine(item)" class="muted meal-meta">{{ macroLine(item) }}</span>
        </article>
      </div>
      <div v-if="picking && group.meal !== 'snack'" class="meal-adds quick-row">
        <button type="button" class="btn btn-small btn-ghost" @click="openAdd(group.meal, 'protein')">加肉</button>
        <button type="button" class="btn btn-small btn-ghost" @click="openAdd(group.meal, 'staple')">加主食</button>
        <button type="button" class="btn btn-small btn-ghost" @click="openAdd(group.meal, 'vegetable')">加青菜</button>
      </div>
      <div v-else-if="picking" class="meal-adds">
        <button type="button" class="btn btn-small btn-ghost" @click="openAdd(group.meal, 'snack')">加一份</button>
      </div>
    </section>
  </div>
  <Teleport to="body">
    <div v-if="openGroup" class="sheet-root" @click.self="close">
      <div class="sheet" role="dialog" aria-modal="true" :aria-label="openGroup.label">
        <header class="sheet-head">
          <h2>{{ editing ? '修改' : openKind && openKind !== 'snack' ? ADD_LABEL[openKind] : '加一份' }} · {{ openGroup.label }}</h2>
          <button ref="cancelRef" type="button" class="meal-add" @click="close">取消</button>
        </header>
        <p v-if="budgetLine(openGroup.meal, budgets[openGroup.meal])" class="sheet-note">
          {{ budgetLine(openGroup.meal, budgets[openGroup.meal]) }}
        </p>
        <div class="sheet-body">
          <PlateBuilder
            v-if="openKind && openKind !== 'snack'"
            :key="`${openGroup.meal}-${openKind}-${editing?.id ?? 'new'}`"
            :group="openKind"
            :room="roomFor(openGroup.meal)"
            :initial="editSeed"
            @save="saveItem"
          />
          <FoodShelf v-else @add="saveSnack" />
        </div>
      </div>
    </div>
  </Teleport>
</template>
