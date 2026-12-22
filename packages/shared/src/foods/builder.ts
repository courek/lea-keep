import { LIMITS } from '../limits'
import type { NutrientTotals } from '../types'
import { findFood } from './catalog'
import { loggedFood, sumTotals, type LoggedFood } from './portions'

const MAX_GRAMS = 1500

export interface PlateChoice {
  proteinId: string
  stapleId: string
  vegetableId: string
  proteinGrams: number
  stapleGrams: number
  vegetableGrams: number
}

export type ComposedPlate =
  | { ok: true; foods: LoggedFood[]; totals: NutrientTotals }
  | { ok: false; message: string }

export function composePlate(choice: PlateChoice): ComposedPlate {
  const parts = [
    { group: 'protein' as const, id: choice.proteinId, grams: choice.proteinGrams },
    { group: 'staple' as const, id: choice.stapleId, grams: choice.stapleGrams },
    { group: 'vegetable' as const, id: choice.vegetableId, grams: choice.vegetableGrams },
  ]
  const foods: LoggedFood[] = []
  for (const part of parts) {
    const food = findFood(part.id)
    if (!food || food.group !== part.group) return { ok: false, message: '这一盘还没选齐。' }
    if (!Number.isInteger(part.grams) || part.grams < 1 || part.grams > MAX_GRAMS) {
      return { ok: false, message: '克数填 1 到 1500 的整数。' }
    }
    const item = loggedFood(food, part.grams)
    if (item.kcal > LIMITS.kcal.max) return { ok: false, message: '这一项热量太高，先把克数改小。' }
    foods.push(item)
  }
  return { ok: true, foods, totals: sumTotals(foods) }
}
