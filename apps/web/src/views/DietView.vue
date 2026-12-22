<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import MealBoard from '@/components/diet/MealBoard.vue'
import ConfirmDialog from '@/components/feedback/ConfirmDialog.vue'
import MacroMeters from '@/components/nutrition/MacroMeters.vue'
import { dayFollow, effectiveMeals } from '@/domain/dayRecord'
import { addDays, formatMonthDay, formatSlash, formatWeekday, fullWeek, isISODate, todayISO } from '@/domain/dates'
import { asText, formatNumber, remainingText, roundTo } from '@/domain/format'
import type { LoggedFood } from '@/domain/foods/portions'
import { LIMITS } from '@/domain/limits'
import { MAIN_MEAL_COUNTS, mainSlots, mealLabel } from '@/domain/schedule'
import { mealsOnDate, sumNutrients } from '@/domain/stats'
import { useDayStore } from '@/stores/days'
import { useMealStore } from '@/stores/meals'
import { usePlanStore } from '@/stores/plans'
import { useProfileStore } from '@/stores/profile'
import { useToastStore } from '@/stores/toast'
import type { MainMealCount, MealEntry, MealType } from '@/domain/types'

const mealStore = useMealStore()
const planStore = usePlanStore()
const profileStore = useProfileStore()
const dayStore = useDayStore()
const toast = useToastStore()
const today = todayISO()
const date = ref(today)
const mode = ref<'plan' | 'record'>('record')
const pendingCopy = ref(false)
const count = computed(() => profileStore.profile.mainMealCount)
const formMeal = ref<MealType>('breakfast')
const formError = ref('')
const pendingDelete = ref<MealEntry | null>(null)

const draft = reactive({
  name: '',
  kcal: '',
  protein: '',
  carb: '',
  fat: '',
})

const recordState = computed(() => ({
  date: date.value,
  today,
  meals: mealStore.entries,
  plans: planStore.entries,
  freeDays: dayStore.freeDays,
  customDays: dayStore.customDays,
}))
const follow = computed(() => dayFollow(recordState.value))
const free = computed(() => dayStore.isFree(date.value))
const planMeals = computed(() => mealsOnDate(planStore.entries, date.value))
const dayMeals = computed(() => {
  if (mode.value === 'plan') return planMeals.value
  if (free.value) return mealsOnDate(mealStore.entries, date.value)
  return effectiveMeals(recordState.value)
})
const week = computed(() => fullWeek(date.value))
const countedMeals = computed(() => (mode.value === 'record' && free.value ? [] : dayMeals.value))
const totals = computed(() => sumNutrients(countedMeals.value))
const plan = computed(() => profileStore.plan)
const targets = computed(() => ({
  kcal: plan.value.calorieTarget,
  protein: plan.value.macros.protein,
  carb: plan.value.macros.carb,
  fat: plan.value.macros.fat,
}))
const slots = computed(() => {
  const planned = mainSlots(count.value).map((item) => ({ meal: item, label: mealLabel(item, count.value) }))
  const extras = (['breakfast', 'lunch', 'dinner', 'meal4', 'meal5'] as MealType[])
    .filter((item) => !planned.some((slot) => slot.meal === item) && dayMeals.value.some((entry) => entry.meal === item))
    .map((item) => ({ meal: item, label: mealLabel(item, count.value) }))
  return [...planned, ...extras, { meal: 'snack' as const, label: '加餐' }]
})

function shift(amount: number) {
  const next = addDays(date.value, amount)
  if (mode.value === 'record' && next > today) return
  date.value = next
}

function openPlan() {
  mode.value = 'plan'
}

function openRecord() {
  mode.value = 'record'
  if (date.value > today) date.value = today
}

function shortWeekday(iso: string) {
  return formatWeekday(iso).replace('星期', '周')
}

function planKcal(iso: string) {
  const total = sumNutrients(mealsOnDate(planStore.entries, iso)).kcal
  return total > 0 ? formatNumber(total) : ''
}

function onDate(event: Event) {
  const input = event.target as HTMLInputElement
  if (!isISODate(input.value) || input.value > today) {
    input.value = date.value
    return
  }
  date.value = input.value
}

function setCount(next: MainMealCount) {
  profileStore.patch({ mainMealCount: next }, { touchCustomized: false })
  if (!mainSlots(next).includes(formMeal.value)) formMeal.value = mainSlots(next)[0]
}

function toggleFree() {
  const next = !free.value
  dayStore.setFree(date.value, next)
  toast.show(next ? '这天不记，不计入热量平均' : '已恢复记录')
}

function sameFood(left: MealEntry, right: MealEntry) {
  return left.meal === right.meal && left.name === right.name && left.kcal === right.kcal && left.protein === right.protein && left.carb === right.carb && left.fat === right.fat
}

function materialize(iso: string) {
  if (iso > today || dayStore.isCustom(iso)) return
  const meals = mealsOnDate(mealStore.entries, iso)
  const plans = mealsOnDate(planStore.entries, iso)
  if (meals.length === 0 && plans.length > 0) {
    const ok = mealStore.addMany(plans.map(({ id, ...rest }) => rest))
    if (!ok) return
  }
  if (plans.length > 0) dayStore.markCustom(iso)
}

function recordCopy(entry: MealEntry) {
  materialize(date.value)
  return mealsOnDate(mealStore.entries, date.value).find((item) => sameFood(item, entry)) ?? entry
}

function parseMacro(raw: string, max: number) {
  if (raw.trim() === '') return 0
  const value = roundTo(Number(raw), 1)
  if (!Number.isFinite(value) || value < 0 || value > max) return null
  return value
}

function confirmRemove() {
  if (!pendingDelete.value) return
  const entry = pendingDelete.value
  if (mode.value === 'plan') planStore.remove(entry.id)
  else mealStore.remove(recordCopy(entry).id)
  pendingDelete.value = null
}

function askCopyWeek() {
  const hasPlan = planStore.entries.some((item) => week.value.days.includes(item.date))
  if (hasPlan) {
    pendingCopy.value = true
    return
  }
  applyCopyWeek()
}

function applyCopyWeek() {
  pendingCopy.value = false
  const copied = planStore.copyPreviousWeek(week.value.start)
  toast.show(copied ? '已照上周排好这一周' : '上周还没有计划')
}

function restorePlan() {
  mealStore.removeOnDate(date.value)
  dayStore.unmarkCustom(date.value)
  toast.show('这天又按计划记了')
}

function activeMenu() {
  if (mode.value === 'record') materialize(date.value)
  return mode.value === 'plan' ? planStore : mealStore
}

function addFood(target: MealType, food: LoggedFood) {
  const ok = activeMenu().add({ ...food, date: date.value, meal: target })
  const label = mealLabel(target, count.value)
  toast.show(ok ? (mode.value === 'plan' ? `已写入${label}` : `已加到${label}`) : '这一项没有加上，检查一下克数')
}

function updateFood(entry: MealEntry, food: LoggedFood) {
  const menu = activeMenu()
  let id = entry.id
  if (mode.value === 'record' && !mealStore.entries.some((item) => item.id === id)) {
    id = mealsOnDate(mealStore.entries, date.value).find((item) => sameFood(item, entry))?.id ?? ''
  }
  const ok = id ? menu.update(id, { ...food, date: date.value, meal: entry.meal }) : false
  toast.show(ok ? '已改好这一项' : '这一项没有改上，检查一下克数')
}

function logSnack(food: LoggedFood) {
  const ok = activeMenu().add({ ...food, date: date.value, meal: 'snack' })
  toast.show(ok ? (mode.value === 'plan' ? '已写入加餐计划' : '已记到加餐') : '这个加餐没有记上')
}

function saveMeal() {
  const name = asText(draft.name)
  const kcalRaw = asText(draft.kcal)
  const kcal = kcalRaw === '' ? null : roundTo(Number(kcalRaw), 0)
  const protein = parseMacro(asText(draft.protein), LIMITS.macro.max)
  const carb = parseMacro(asText(draft.carb), LIMITS.carb.max)
  const fat = parseMacro(asText(draft.fat), LIMITS.macro.max)
  if (!name || name.length > LIMITS.name.max) {
    formError.value = '请填写食物名称，最多 40 个字。'
    return
  }
  if (kcal === null || !Number.isFinite(kcal) || kcal < LIMITS.kcal.min || kcal > LIMITS.kcal.max || protein === null || carb === null || fat === null) {
    formError.value = '热量和营养请填数字。热量不超过 5000，不确定的营养可以留空，会按 0 计算。'
    return
  }
  const payload = { date: date.value, meal: formMeal.value, name, kcal, protein, carb, fat }
  const ok = activeMenu().add(payload)
  if (!ok) {
    formError.value = '这条记录没有保存，请检查日期和数字。'
    return
  }
  toast.show(mode.value === 'plan' ? '已写入计划' : `已记到${mealLabel(formMeal.value, count.value)}`)
  formError.value = ''
  draft.name = ''
  draft.kcal = ''
  draft.protein = ''
  draft.carb = ''
  draft.fat = ''
}

</script>

<template>
  <div class="page">
    <header class="page-head">
      <p class="eyebrow">饮食</p>
      <h1>{{ mode === 'plan' ? '排这一周' : '记录吃了什么' }}</h1>
      <p class="lede">米饭、肉、青菜按熟重，燕麦和坚果按干的。</p>
    </header>

    <div class="seg" role="group" aria-label="计划和记录">
      <button type="button" :class="{ 'is-selected': mode === 'plan' }" @click="openPlan">本周计划</button>
      <button type="button" :class="{ 'is-selected': mode === 'record' }" @click="openRecord">当天记录</button>
    </div>

    <div v-if="mode === 'plan'" class="datebar">
      <button type="button" class="btn btn-ghost" @click="shift(-7)">上一周</button>
      <span>{{ formatMonthDay(week.start) }} – {{ formatMonthDay(week.end) }}</span>
      <button type="button" class="btn btn-ghost" @click="shift(7)">下一周</button>
      <button type="button" class="btn btn-small btn-ghost" @click="askCopyWeek">照上周排</button>
    </div>
    <div v-if="mode === 'plan'" class="quick-row">
      <button
        v-for="day in week.days"
        :key="day"
        type="button"
        class="day-chip"
        :class="{ 'is-selected': date === day }"
        @click="date = day"
      >
        <span>{{ shortWeekday(day) }}</span>
        <small>{{ planKcal(day) || formatSlash(day) }}</small>
      </button>
    </div>

    <div v-else class="datebar">
      <button type="button" class="btn btn-ghost" aria-label="前一天" @click="shift(-1)">前一天</button>
      <label class="field-control">
        <input :value="date" type="date" :max="today" @change="onDate" />
      </label>
      <button type="button" class="btn btn-ghost" :disabled="date >= today" aria-label="后一天" @click="shift(1)">后一天</button>
      <button v-if="date !== today" type="button" class="btn btn-small btn-ghost" @click="date = today">回到今天</button>
      <button type="button" class="btn btn-small" :class="free ? 'btn-primary' : 'btn-ghost'" @click="toggleFree">
        {{ free ? '恢复记录' : '这天不记' }}
      </button>
      <span class="muted date-note">{{ formatWeekday(date) }}</span>
    </div>

    <p v-if="mode === 'plan'" class="muted">
      {{ formatMonthDay(date) }}的计划。到了当天会按这份记；那天若有改动，只改记录。
      <template v-if="free"> 记录里这天不记，计划可以先留着。</template>
    </p>
    <p v-else-if="follow === 'plan'" class="muted">{{ date === today ? '今天' : '这天' }}按计划记。这里的改动不会改掉原来的菜单。</p>
    <p v-else-if="follow === 'custom'" class="muted">这天已经按实际吃的改过。</p>
    <p v-else-if="!free" class="muted">{{ date === today ? '今天' : formatMonthDay(date) }} · {{ countedMeals.length ? remainingText(totals.kcal, plan.calorieTarget) : '这天还没有计划。可以先去排一周。' }}</p>
    <div v-if="mode === 'record' && follow === 'custom' && planMeals.length" class="quick-row">
      <button type="button" class="btn btn-small btn-ghost" @click="restorePlan">恢复成计划</button>
    </div>

    <template v-if="mode === 'record' && free">
      <section class="card stack">
        <h2>这天不记</h2>
        <p class="muted">随便吃的一天，不写食物，也不进入热量平均。已经写下的还留着，恢复记录之后会计入。</p>
      </section>
      <MealBoard :meals="dayMeals" :slots="slots" :targets="targets" :count="count" @remove="pendingDelete = $event" />
    </template>

    <template v-else>
      <section class="card stack">
        <div class="section-title">
          <h2>每天几顿主餐</h2>
        </div>
        <div class="quick-row" role="group" aria-label="主餐顿数">
          <button
            v-for="item in MAIN_MEAL_COUNTS"
            :key="item"
            type="button"
            class="chip"
            :class="{ 'is-selected': count === item }"
            @click="setCount(item)"
          >
            {{ item }} 顿
          </button>
        </div>
        <p class="muted">一天吃到 {{ formatNumber(plan.calorieTarget) }} 千卡以内。蛋白质和脂肪按体重，主食补满剩下的热量。</p>
      </section>

      <section class="card">
        <MacroMeters :totals="totals" :targets="targets" />
      </section>

      <MealBoard
        :meals="dayMeals"
        :slots="slots"
        :targets="targets"
        :count="count"
        picking
        @add="addFood"
        @update="updateFood"
        @snack="logSnack"
        @remove="pendingDelete = $event"
      />

      <details class="card details">
        <summary>自己填数字</summary>
        <form class="stack" @submit.prevent="saveMeal">
          <p class="muted">包装上有表、或者上面没有的食物，写在这里。{{ mode === 'plan' ? '写入' : '记到' }}{{ mealLabel(formMeal, count) }}。</p>
          <div class="quick-row">
            <button
              v-for="item in slots"
              :key="item.meal"
              type="button"
              class="chip"
              :class="{ 'is-selected': formMeal === item.meal }"
              @click="formMeal = item.meal"
            >
              {{ item.label }}
            </button>
          </div>
          <div class="form-grid cols-2">
            <label class="field">
              <span class="field-label">食物</span>
              <span class="field-control">
                <input v-model="draft.name" type="text" maxlength="40" placeholder="例如：鸡胸肉" autocomplete="off" />
              </span>
            </label>
            <label class="field">
              <span class="field-label">热量</span>
              <span class="field-control">
                <input v-model="draft.kcal" type="number" inputmode="decimal" min="0" max="5000" step="1" placeholder="0" />
                <em>千卡</em>
              </span>
            </label>
            <label class="field">
              <span class="field-label">蛋白质</span>
              <span class="field-control">
                <input v-model="draft.protein" type="number" inputmode="decimal" min="0" step="0.1" placeholder="0" />
                <em>g</em>
              </span>
            </label>
            <label class="field">
              <span class="field-label">碳水</span>
              <span class="field-control">
                <input v-model="draft.carb" type="number" inputmode="decimal" min="0" step="0.1" placeholder="0" />
                <em>g</em>
              </span>
            </label>
            <label class="field">
              <span class="field-label">脂肪</span>
              <span class="field-control">
                <input v-model="draft.fat" type="number" inputmode="decimal" min="0" step="0.1" placeholder="0" />
                <em>g</em>
              </span>
            </label>
          </div>
          <p v-if="formError" class="form-error">{{ formError }}</p>
          <div class="quick-row">
            <button type="submit" class="btn btn-primary">加入这一餐</button>
          </div>
        </form>
      </details>
    </template>

    <ConfirmDialog
      :open="pendingDelete !== null"
      title="删除这条饮食？"
      :message="pendingDelete ? `将删除「${pendingDelete.name}」。` : ''"
      confirm-label="删除"
      danger
      @cancel="pendingDelete = null"
      @confirm="confirmRemove"
    />
    <ConfirmDialog
      :open="pendingCopy"
      title="照上周排？"
      message="这一周已有计划，会换成上周的菜单。已经记过的日子不受影响。"
      confirm-label="换成上周"
      @cancel="pendingCopy = false"
      @confirm="applyCopyWeek"
    />
  </div>
</template>
