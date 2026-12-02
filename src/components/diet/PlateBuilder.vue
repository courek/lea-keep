<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatNumber } from '@/domain/format'
import { findFood, foodsInGroup } from '@/domain/foods/catalog'
import { loggedFood, portionNutrients, type LoggedFood } from '@/domain/foods/portions'
import type { CatalogFood, FoodGroup } from '@/domain/foods/types'
import { overBy } from '@/domain/schedule'

const props = defineProps<{
  group: Extract<FoodGroup, 'protein' | 'staple' | 'vegetable'>
  room: number
  initial?: { foodId: string; grams: number }
}>()

const emit = defineEmits<{
  save: [item: LoggedFood]
}>()

const usual = computed(() => foodsInGroup(props.group).filter((food) => food.tier !== 'sparing'))
const sparing = computed(() => foodsInGroup(props.group).filter((food) => food.tier === 'sparing'))
const foodId = ref(props.initial?.foodId ?? usual.value[0]?.id ?? sparing.value[0]?.id ?? '')
const grams = ref(props.initial?.grams ?? findFood(foodId.value)?.portions[0]?.grams ?? 100)
const food = computed(() => findFood(foodId.value))
const kcal = computed(() => {
  if (!food.value || !Number.isInteger(grams.value) || grams.value < 1 || grams.value > 1500) return null
  return portionNutrients(food.value, grams.value).kcal
})
const over = computed(() => (kcal.value === null ? 0 : overBy(kcal.value, props.room)))

function choose(next: CatalogFood) {
  foodId.value = next.id
  grams.value = next.portions[0]?.grams ?? 100
}

function save() {
  if (!food.value || kcal.value === null) return
  emit('save', loggedFood(food.value, grams.value))
}
</script>

<template>
  <div class="meal-pick">
    <div class="quick-row">
      <button
        v-for="item in usual"
        :key="item.id"
        type="button"
        class="chip"
        :class="{ 'is-selected': foodId === item.id }"
        @click="choose(item)"
      >
        {{ item.name }}
      </button>
    </div>
    <details v-if="sparing.length" class="details">
      <summary>少用的</summary>
      <div class="quick-row">
        <button
          v-for="item in sparing"
          :key="item.id"
          type="button"
          class="chip"
          :class="{ 'is-selected': foodId === item.id }"
          @click="choose(item)"
        >
          {{ item.name }}
        </button>
      </div>
    </details>
    <div class="quick-row">
      <label class="field-control gram-field">
        <input v-model.number="grams" type="number" inputmode="numeric" min="1" max="1500" step="1" aria-label="克数" />
        <em>{{ food?.unit ?? '克' }}</em>
      </label>
      <button
        v-for="portion in food?.portions ?? []"
        :key="portion.label"
        type="button"
        class="btn btn-small btn-ghost"
        @click="grams = portion.grams"
      >
        {{ portion.label }} {{ portion.grams }}{{ food?.unit }}
      </button>
      <span v-if="kcal !== null" class="muted">{{ formatNumber(kcal) }} 千卡</span>
    </div>
    <p v-if="kcal === null" class="form-error">克数填 1 到 1500 的整数。</p>
    <p v-else-if="over > 0" class="plate-warn">超了 {{ formatNumber(over) }} 千卡。可以把克数改小。</p>
    <p v-else class="muted">加完这项，最多还剩 {{ formatNumber(room - kcal) }} 千卡。</p>
    <div class="quick-row">
      <button type="button" class="btn btn-primary" :disabled="kcal === null" @click="save">保存</button>
    </div>
  </div>
</template>
