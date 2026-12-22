import { describe, expect, it } from 'vitest'
import { copyWeekPlan, dayFollow, effectiveMeals } from './dayRecord'
import type { MealEntry } from './types'

function line(partial: Partial<MealEntry> & Pick<MealEntry, 'date' | 'name'>): MealEntry {
  return {
    id: partial.id ?? partial.date + partial.name,
    meal: partial.meal ?? 'lunch',
    kcal: partial.kcal ?? 100,
    protein: partial.protein ?? 1,
    carb: partial.carb ?? 1,
    fat: partial.fat ?? 1,
    ...partial,
  }
}

const today = '2026-12-01'

describe('day record follows the plan until it is changed', () => {
  it('counts today from the plan when the record was not changed', () => {
    const plans = [line({ date: today, name: '鸡胸肉' })]
    expect(dayFollow({ date: today, today, meals: [], plans, freeDays: [], customDays: [] })).toBe('plan')
    expect(effectiveMeals({ date: today, today, meals: [], plans, freeDays: [], customDays: [] }).map((item) => item.name)).toEqual(['鸡胸肉'])
  })

  it('keeps a future plan out of what has been eaten', () => {
    const plans = [line({ date: '2026-12-03', name: '明天的饭' })]
    expect(effectiveMeals({ date: '2026-12-03', today, meals: [], plans, freeDays: [], customDays: [] })).toEqual([])
  })

  it('uses the changed record and leaves the plan numbers alone', () => {
    const plans = [line({ date: today, name: '计划鸡胸', kcal: 200 })]
    const meals = [line({ date: today, name: '实际牛肉', kcal: 300 })]
    const eaten = effectiveMeals({ date: today, today, meals, plans, freeDays: [], customDays: [today] })
    expect(eaten.map((item) => item.name)).toEqual(['实际牛肉'])
    expect(plans[0].kcal).toBe(200)
  })

  it('does not fall back to the plan after the record was cleared', () => {
    const plans = [line({ date: today, name: '计划鸡胸' })]
    expect(effectiveMeals({ date: today, today, meals: [], plans, freeDays: [], customDays: [today] })).toEqual([])
  })

  it('still counts an older log that was written before plans existed', () => {
    const meals = [line({ date: today, name: '手记' })]
    expect(dayFollow({ date: today, today, meals, plans: [], freeDays: [], customDays: [] })).toBe('record')
    expect(effectiveMeals({ date: today, today, meals, plans: [], freeDays: [], customDays: [] })).toHaveLength(1)
  })

  it('skips a free day', () => {
    const plans = [line({ date: today, name: '计划' })]
    expect(effectiveMeals({ date: today, today, meals: [], plans, freeDays: [today], customDays: [] })).toEqual([])
  })

  it('copies the previous week onto an empty week and keeps the old days', () => {
    const original = line({ id: 'old', date: '2026-11-24', name: '鸡胸肉', kcal: 248 })
    const result = copyWeekPlan([original], '2026-12-01', () => 'new')
    expect(result.copied).toBe(1)
    expect(result.plans.map((item) => `${item.date}:${item.name}:${item.id}`)).toEqual([
      '2026-11-24:鸡胸肉:old',
      '2026-12-01:鸡胸肉:new',
    ])
  })

  it('reports when last week has nothing to copy', () => {
    expect(copyWeekPlan([], '2026-12-01', () => 'new').copied).toBe(0)
  })
})
