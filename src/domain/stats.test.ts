import { describe, expect, it } from 'vitest'
import { addDays, weekToDate } from './dates'
import { averageLoggedCalories, buildWeekSummary, oversByMeal, weightsInRange } from './stats'
import type { MealEntry, WeightEntry } from './types'

function meal(partial: Partial<MealEntry> & Pick<MealEntry, 'date' | 'kcal'>): MealEntry {
  return {
    id: partial.id ?? partial.date + partial.kcal,
    meal: partial.meal ?? 'lunch',
    name: partial.name ?? '午饭',
    protein: partial.protein ?? 0,
    carb: partial.carb ?? 0,
    fat: partial.fat ?? 0,
    ...partial,
  }
}

describe('dates and stats', () => {
  it('starts the week on Monday and stops at today', () => {
    expect(weekToDate('2026-11-30')).toMatchObject({ start: '2026-11-30', end: '2026-11-30' })
    expect(weekToDate('2026-12-02').days).toEqual(['2026-11-30', '2026-12-01', '2026-12-02'])
  })

  it('averages only the days that have meals', () => {
    const result = averageLoggedCalories(
      [meal({ date: '2026-11-30', kcal: 500 }), meal({ date: '2026-11-30', kcal: 700 }), meal({ date: '2026-11-28', kcal: 900 })],
      ['2026-11-28', '2026-11-29', '2026-11-30'],
    )
    expect(result).toEqual({ average: 1050, loggedDays: 2 })
  })

  it('keeps the last 30 days inclusive', () => {
    const entries: WeightEntry[] = [
      { id: 'old', date: addDays('2026-11-30', -30), weightKg: 80 },
      { id: 'edge', date: addDays('2026-11-30', -29), weightKg: 79 },
      { id: 'today', date: '2026-11-30', weightKg: 78 },
    ]
    expect(weightsInRange(entries, '30d', '2026-11-30').map((entry) => entry.id)).toEqual(['edge', 'today'])
    expect(weightsInRange(entries, 'all', '2026-11-30')).toHaveLength(3)
  })

  it('summarises the current week', () => {
    const summary = buildWeekSummary({
      today: '2026-12-02',
      proteinTarget: 100,
      meals: [
        meal({ date: '2026-11-30', kcal: 1800, protein: 100 }),
        meal({ date: '2026-12-02', kcal: 2000, protein: 80 }),
      ],
      weights: [
        { id: 'a', date: '2026-11-30', weightKg: 75 },
        { id: 'b', date: '2026-12-02', weightKg: 74.4 },
      ],
    })
    expect(summary.loggedDays).toBe(2)
    expect(summary.averageKcal).toBe(1900)
    expect(summary.proteinHitDays).toBe(1)
    expect(summary.weightDeltaKg).toBe(-0.6)
  })

  it('marks fat over the ceiling and leaves staple alone', () => {
    const meals = [
      meal({ date: '2026-12-01', meal: 'breakfast', name: '红薯', kcal: 240, carb: 50 }),
      meal({ date: '2026-12-01', meal: 'lunch', name: '虾', kcal: 140, carb: 8 }),
      meal({ date: '2026-12-01', meal: 'dinner', name: '米饭', kcal: 230, carb: 52, fat: 40 }),
    ]
    const marks = oversByMeal(meals, { kcal: 2000, protein: 120, carb: 90, fat: 30 }, 3)
    expect(marks.breakfast).toBeUndefined()
    expect(marks.lunch).toBeUndefined()
    expect(marks.dinner).toEqual(['脂肪过多'])
  })
})
