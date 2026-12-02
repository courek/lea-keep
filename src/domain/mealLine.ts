import { isISODate, todayISO } from './dates'
import { roundTo } from './format'
import { LIMITS } from './limits'
import type { MealEntry } from './types'

export type MealInput = Omit<MealEntry, 'id'>

export function normalizeMealLine(input: MealInput, allowFuture: boolean): MealInput | null {
  const name = input.name.trim()
  if (!isISODate(input.date)) return null
  if (!allowFuture && input.date > todayISO()) return null
  if (name.length < LIMITS.name.min || name.length > LIMITS.name.max) return null
  const kcal = roundTo(input.kcal, 0)
  const protein = roundTo(input.protein, 1)
  const carb = roundTo(input.carb, 1)
  const fat = roundTo(input.fat, 1)
  if (!inRange(kcal, LIMITS.kcal) || !inRange(protein, LIMITS.macro) || !inRange(carb, LIMITS.carb) || !inRange(fat, LIMITS.macro)) {
    return null
  }
  return { ...input, name, kcal, protein, carb, fat }
}

function inRange(value: number, limit: { min: number; max: number }) {
  return Number.isFinite(value) && value >= limit.min && value <= limit.max
}
