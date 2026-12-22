import type { MainMealCount, MealEntry, MealType } from './types'

export const MAIN_MEAL_COUNTS: MainMealCount[] = [3, 4, 5]

const MAIN_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'meal4', 'meal5']

const CLASSIC_LABEL: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  meal4: '第4顿',
  meal5: '第5顿',
  snack: '加餐',
}

const NUMBERED_LABEL: Record<MealType, string> = {
  breakfast: '第1顿',
  lunch: '第2顿',
  dinner: '第3顿',
  meal4: '第4顿',
  meal5: '第5顿',
  snack: '加餐',
}

export function mainSlots(count: MainMealCount): MealType[] {
  return MAIN_ORDER.slice(0, count)
}

export function mealLabel(meal: MealType, count: MainMealCount): string {
  if (meal === 'snack') return '加餐'
  return count === 3 ? CLASSIC_LABEL[meal] : NUMBERED_LABEL[meal]
}

/** 每顿主餐的参考热量。一天的目标不变，只是平分给这几顿。 */
export function mealShare(calorieTarget: number, count: MainMealCount): number {
  return Math.round(calorieTarget / count)
}

export function overBy(kcal: number, share: number): number {
  return Math.max(0, Math.round(kcal - share))
}

export interface SlotBudget {
  used: number
  /** 这一顿还空着时，建议它使用的热量。已经有食物则为 null。 */
  suggest: number | null
  /** 已经吃过的餐：扣掉全部已记主餐和加餐后，还没分出去的热量。 */
  left: number | null
  laterOpen: number
}

/** 按餐次往下分。前面用掉的不再平均，剩下的只分给还空着的主餐。加餐算已经花掉。 */
export function slotBudgets(meals: MealEntry[], calorieTarget: number, slots: MealType[]): Partial<Record<MealType, SlotBudget>> {
  const usedOf = (meal: MealType) => Math.round(meals.filter((item) => item.meal === meal).reduce((sum, item) => sum + item.kcal, 0))
  const snack = usedOf('snack')
  const used = slots.map((meal) => usedOf(meal))
  const open = used.map((value) => value === 0)
  const openCount = open.filter(Boolean).length
  const spent = snack + used.reduce((sum, value) => sum + value, 0)
  const pool = Math.round(calorieTarget - spent)
  const each = openCount > 0 ? Math.round(pool / openCount) : 0
  const result: Partial<Record<MealType, SlotBudget>> = {}
  slots.forEach((meal, index) => {
    const amount = used[index]
    result[meal] = {
      used: amount,
      suggest: amount > 0 ? null : each,
      left: amount > 0 ? pool : null,
      laterOpen: open.slice(index + 1).filter(Boolean).length,
    }
  })
  return result
}
