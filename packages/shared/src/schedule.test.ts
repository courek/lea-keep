import { describe, expect, it } from 'vitest'
import { composePlate } from './foods/builder'
import { portionNutrients } from './foods/portions'
import { findFood } from './foods/catalog'
import { mealLabel, mealShare, mainSlots, overBy, slotBudgets } from './schedule'
import { averageLoggedCalories } from './stats'
import type { MealEntry } from './types'

describe('meal plan', () => {
  it('splits the day into equal main meals and leaves snack out', () => {
    expect(mainSlots(3)).toEqual(['breakfast', 'lunch', 'dinner'])
    expect(mainSlots(5)).toEqual(['breakfast', 'lunch', 'dinner', 'meal4', 'meal5'])
    expect(mealShare(2249, 5)).toBe(450)
    expect(mealShare(2249, 3)).toBe(750)
    expect(mealLabel('breakfast', 3)).toBe('早餐')
    expect(mealLabel('breakfast', 5)).toBe('第1顿')
    expect(mealLabel('snack', 5)).toBe('加餐')
  })

  it('warns when beef and sweet potato pass one meal of a five-meal day', () => {
    const beef = findFood('protein-beef')
    const sweet = findFood('staple-sweet-potato')
    expect(beef && portionNutrients(beef, 200).kcal).toBe(340)
    expect(sweet && portionNutrients(sweet, 200).kcal).toBe(172)
    expect(overBy(340 + 172, mealShare(2249, 5))).toBe(62)
  })

  it('builds one meat, one staple, and one vegetable', () => {
    const plate = composePlate({
      proteinId: 'protein-beef',
      stapleId: 'staple-sweet-potato',
      vegetableId: 'veg-cucumber',
      proteinGrams: 200,
      stapleGrams: 200,
      vegetableGrams: 200,
    })
    expect(plate.ok).toBe(true)
    if (!plate.ok) return
    expect(plate.foods.map((food) => food.name)).toEqual(['瘦牛肉 200克', '红薯 200克', '黄瓜 200克'])
    expect(plate.totals.kcal).toBe(340 + 172 + 32)
  })

  it('gives the next meals only what is still unspent', () => {
    const meals: MealEntry[] = [
      { id: 'a', date: '2026-12-01', meal: 'breakfast', name: '早餐', kcal: 300, protein: 0, carb: 0, fat: 0 },
      { id: 'b', date: '2026-12-01', meal: 'snack', name: '坚果', kcal: 90, protein: 0, carb: 0, fat: 0 },
    ]
    const budgets = slotBudgets(meals, 2100, ['breakfast', 'lunch', 'dinner'])
    expect(budgets.breakfast).toMatchObject({ used: 300, left: 1710, laterOpen: 2, suggest: null })
    expect(budgets.lunch?.suggest).toBe(855)
    expect(budgets.dinner?.suggest).toBe(855)
  })

  it('keeps a free day out of the calorie average', () => {
    const meals: MealEntry[] = [
      { id: 'a', date: '2026-12-01', meal: 'lunch', name: '午饭', kcal: 2000, protein: 0, carb: 0, fat: 0 },
      { id: 'b', date: '2026-12-02', meal: 'lunch', name: '随便吃', kcal: 4000, protein: 0, carb: 0, fat: 0 },
    ]
    const result = averageLoggedCalories(meals, ['2026-12-01', '2026-12-02'], ['2026-12-02'])
    expect(result).toEqual({ average: 2000, loggedDays: 1 })
  })
})
