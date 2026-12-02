import { effectiveMeals } from './dayRecord'
import { addDays, weekToDate } from './dates'
import { roundTo } from './format'
import type { MealEntry, MealType, NutrientTotals, WeightEntry } from './types'

export function emptyTotals(): NutrientTotals {
  return { kcal: 0, protein: 0, carb: 0, fat: 0 }
}

export function sumNutrients(meals: MealEntry[]): NutrientTotals {
  return meals.reduce((total, meal) => {
    total.kcal += meal.kcal
    total.protein += meal.protein
    total.carb += meal.carb
    total.fat += meal.fat
    return total
  }, emptyTotals())
}

export function mealsOnDate(meals: MealEntry[], date: string): MealEntry[] {
  return meals.filter((meal) => meal.date === date)
}

const OVER_LABEL = {
  kcal: '热量过多',
  protein: '蛋白质过多',
  carb: '碳水过多',
  fat: '脂肪过多',
} as const

/**
 * 热量、蛋白质或脂肪超过上限时，标出超过「每顿一份」的餐。
 * 主食不设克数，不标碳水过多。每顿都没单独超过、但加起来超了，就标最高的那一餐。
 */
export function oversByMeal(meals: MealEntry[], targets: NutrientTotals, mealCount: number): Partial<Record<MealType, string[]>> {
  const day = sumNutrients(meals)
  const share = Math.max(1, mealCount)
  const grouped = new Map<MealType, NutrientTotals>()
  for (const meal of meals) {
    const current = grouped.get(meal.meal) ?? emptyTotals()
    current.kcal += meal.kcal
    current.protein += meal.protein
    current.carb += meal.carb
    current.fat += meal.fat
    grouped.set(meal.meal, current)
  }

  const result: Partial<Record<MealType, string[]>> = {}
  for (const key of ['kcal', 'protein', 'fat'] as const) {
    if (!(targets[key] > 0 && day[key] > targets[key] + 0.05)) continue
    const limit = targets[key] / share
    const overSlots = [...grouped.entries()].filter(([, total]) => total[key] > limit + 0.05)
    const marked = overSlots.length > 0 ? overSlots : [...grouped.entries()].sort((a, b) => b[1][key] - a[1][key]).slice(0, 1).filter(([, total]) => total[key] > 0)
    for (const [meal] of marked) {
      const labels = result[meal] ?? []
      labels.push(OVER_LABEL[key])
      result[meal] = labels
    }
  }
  return result
}

export function averageLoggedCalories(
  meals: MealEntry[],
  days: string[],
  freeDays: string[] = [],
  options: { plans?: MealEntry[]; customDays?: string[]; today?: string } = {},
): { average: number | null; loggedDays: number } {
  const today = options.today ?? days[days.length - 1] ?? ''
  let loggedDays = 0
  let total = 0
  for (const day of days) {
    const dayMeals = effectiveMeals({
      date: day,
      today,
      meals,
      plans: options.plans ?? [],
      freeDays,
      customDays: options.customDays ?? [],
    })
    if (dayMeals.length === 0) continue
    loggedDays += 1
    total += sumNutrients(dayMeals).kcal
  }
  if (loggedDays === 0) return { average: null, loggedDays: 0 }
  return { average: Math.round(total / loggedDays), loggedDays }
}

export interface WeekSummary {
  start: string
  end: string
  loggedDays: number
  freeDayCount: number
  averageKcal: number | null
  proteinHitDays: number
  weightDeltaKg: number | null
}

export function buildWeekSummary(input: {
  today: string
  meals: MealEntry[]
  weights: WeightEntry[]
  proteinTarget: number
  freeDays?: string[]
  plans?: MealEntry[]
  customDays?: string[]
}): WeekSummary {
  const range = weekToDate(input.today)
  const freeDays = input.freeDays ?? []
  const free = new Set(freeDays)
  const plans = input.plans ?? []
  const customDays = input.customDays ?? []
  const average = averageLoggedCalories(input.meals, range.days, freeDays, { plans, customDays, today: input.today })
  let proteinHitDays = 0
  for (const day of range.days) {
    const dayMeals = effectiveMeals({
      date: day,
      today: input.today,
      meals: input.meals,
      plans,
      freeDays,
      customDays,
    })
    if (dayMeals.length === 0) continue
    if (sumNutrients(dayMeals).protein + 0.05 >= input.proteinTarget) proteinHitDays += 1
  }

  const weekWeights = input.weights
    .filter((entry) => entry.date >= range.start && entry.date <= range.end)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
  const weightDeltaKg =
    weekWeights.length >= 2
      ? roundTo(weekWeights[weekWeights.length - 1].weightKg - weekWeights[0].weightKg, 1)
      : null

  return {
    start: range.start,
    end: range.end,
    loggedDays: average.loggedDays,
    freeDayCount: range.days.filter((day) => free.has(day)).length,
    averageKcal: average.average,
    proteinHitDays,
    weightDeltaKg,
  }
}

export function weightsInRange(entries: WeightEntry[], mode: '30d' | 'all', today: string): WeightEntry[] {
  if (mode === 'all') return entries
  const start = addDays(today, -29)
  return entries.filter((entry) => entry.date >= start && entry.date <= today)
}

export function latestWeight(entries: WeightEntry[]): WeightEntry | null {
  if (entries.length === 0) return null
  return entries[entries.length - 1]
}
