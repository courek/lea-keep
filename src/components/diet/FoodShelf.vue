<script setup lang="ts">
import { computed, ref } from 'vue'
import { foodsInGroup } from '@/domain/foods/catalog'
import { loggedFood, portionNutrients, type LoggedFood } from '@/domain/foods/portions'
import { GROUP_LABEL, GROUP_ORDER, TIER_LABEL, type FoodGroup } from '@/domain/foods/types'

const emit = defineEmits<{ add: [item: LoggedFood] }>()
const group = ref<FoodGroup>('snack')
const foods = computed(() => foodsInGroup(group.value))
</script>

<template>
  <div class="meal-pick">
    <p class="muted">酸奶、水果、油，点一份就记上。不算进上面几顿主餐，热量仍算进今天。</p>
    <div class="quick-row" role="group" aria-label="食物分类">
      <button
        v-for="item in GROUP_ORDER"
        :key="item"
        type="button"
        class="chip"
        :class="{ 'is-selected': group === item }"
        @click="group = item"
      >
        {{ GROUP_LABEL[item] }}
      </button>
    </div>
    <p v-if="group === 'oil'" class="muted">液态油都按每克约 9 千卡。推荐和少用差在饱和脂肪，不差在热量。黄油单独算。</p>
    <p v-else-if="group === 'snack'" class="muted">这里按常见的一小份。奶茶品牌差很多，不给一个固定数。</p>
    <div>
      <article v-for="food in foods" :key="food.id" class="food-pick">
        <div class="food-pick-name">
          <strong>{{ food.name }}</strong>
          <span class="tier" :class="`tier-${food.tier}`">{{ TIER_LABEL[food.tier] }}</span>
        </div>
        <div class="food-pick-portions">
          <button
            v-for="portion in food.portions"
            :key="portion.label"
            type="button"
            class="btn btn-small btn-ghost"
            @click="emit('add', loggedFood(food, portion.grams))"
          >
            {{ portion.label }} {{ portion.grams }}{{ food.unit }} · {{ portionNutrients(food, portion.grams).kcal }}
          </button>
        </div>
      </article>
    </div>
  </div>
</template>
