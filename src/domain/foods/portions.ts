import { roundTo } from '../format'
import type { NutrientTotals } from '../types'
import type { CatalogFood } from './types'

export interface LoggedFood {
  name: string
  kcal: number
  protein: number
  carb: number
  fat: number
}

export function portionNutrients(food: CatalogFood, grams: number): NutrientTotals {
  const factor = grams / 100
  return {
    kcal: roundTo(food.per100.kcal * factor, 0),
    protein: roundTo(food.per100.protein * factor, 1),
    carb: roundTo(food.per100.carb * factor, 1),
    fat: roundTo(food.per100.fat * factor, 1),
  }
}

export function loggedFood(food: CatalogFood, grams: number): LoggedFood {
  return {
    name: `${food.name} ${grams}${food.unit}`,
    ...portionNutrients(food, grams),
  }
}

export function sumTotals(items: NutrientTotals[]): NutrientTotals {
  const raw = items.reduce(
    (total, item) => ({
      kcal: total.kcal + item.kcal,
      protein: total.protein + item.protein,
      carb: total.carb + item.carb,
      fat: total.fat + item.fat,
    }),
    { kcal: 0, protein: 0, carb: 0, fat: 0 },
  )
  return {
    kcal: roundTo(raw.kcal, 0),
    protein: roundTo(raw.protein, 1),
    carb: roundTo(raw.carb, 1),
    fat: roundTo(raw.fat, 1),
  }
}
