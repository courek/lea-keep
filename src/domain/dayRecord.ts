import { addDays, eachDay } from './dates'
import type { MealEntry } from './types'

export type DayFollow = 'free' | 'custom' | 'plan' | 'record' | 'empty'

export function dayFollow(input: {
  date: string
  today: string
  meals: MealEntry[]
  plans: MealEntry[]
  freeDays: string[]
  customDays: string[]
}): DayFollow {
  if (input.date > input.today) return 'empty'
  if (input.freeDays.includes(input.date)) return 'free'
  const meals = input.meals.some((item) => item.date === input.date)
  const plans = input.plans.some((item) => item.date === input.date)
  if (input.customDays.includes(input.date)) return 'custom'
  if (meals) return 'record'
  if (plans) return 'plan'
  return 'empty'
}

/** 今天和过去：没改过就用计划，改过就用记录。将来的计划不算吃过。 */
export function effectiveMeals(input: {
  date: string
  today: string
  meals: MealEntry[]
  plans: MealEntry[]
  freeDays: string[]
  customDays: string[]
}): MealEntry[] {
  if (input.date > input.today || input.freeDays.includes(input.date)) return []
  const meals = input.meals.filter((item) => item.date === input.date)
  const plans = input.plans.filter((item) => item.date === input.date)
  if (input.customDays.includes(input.date) || meals.length > 0) return meals
  return plans
}

export function copyWeekPlan(plans: MealEntry[], weekStart: string, newId: () => string): { plans: MealEntry[]; copied: number } {
  const sourceDays = eachDay(addDays(weekStart, -7), addDays(weekStart, -1))
  const targetDays = eachDay(weekStart, addDays(weekStart, 6))
  const source = plans.filter((item) => sourceDays.includes(item.date))
  if (source.length === 0) return { plans, copied: 0 }
  const kept = plans.filter((item) => !targetDays.includes(item.date))
  const copies = source.map((item) => ({
    ...item,
    id: newId(),
    date: targetDays[sourceDays.indexOf(item.date)],
  }))
  return { plans: [...kept, ...copies], copied: copies.length }
}
