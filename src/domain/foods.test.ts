import { describe, expect, it } from 'vitest'
import { FOODS, findFood, plateSeed } from './foods/catalog'
import { portionNutrients } from './foods/portions'
import { PRESET_PLATES, resolvePreset, rollPlate } from './foods/plates'

describe('household foods', () => {
  it('counts a spoon of oil as 90 kcal and butter as 72', () => {
    const oil = findFood('oil-canola')
    const butter = findFood('oil-butter')
    expect(oil).toBeTruthy()
    expect(butter).toBeTruthy()
    expect(portionNutrients(oil!, 10)).toMatchObject({ kcal: 90, fat: 10 })
    expect(portionNutrients(butter!, 10)).toMatchObject({ kcal: 72, fat: 8.1 })
  })

  it('gives cooking fats the same calories and keeps butter separate', () => {
    const oils = FOODS.filter((food) => food.group === 'oil' && food.id !== 'oil-butter')
    expect(oils.every((food) => food.per100.kcal === 899)).toBe(true)
    expect(findFood('oil-butter')?.per100.kcal).toBe(720)
  })

  it('totals the chicken, broccoli, and sweet potato plate', () => {
    const plate = resolvePreset(PRESET_PLATES[0])
    expect(plate.lines.map((line) => line.name)).toEqual(['鸡胸肉', '西兰花', '红薯'])
    expect(plate.totals).toEqual({ kcal: 490, protein: 54.5, carb: 54, fat: 6.4 })
  })

  it('reads a saved plate back into the food library', () => {
    expect(plateSeed(['虾 150克', '番茄 150克', '土豆 200克'])).toMatchObject({
      proteinId: 'protein-shrimp',
      proteinGrams: 150,
      vegetableId: 'veg-tomato',
      vegetableGrams: 150,
      stapleId: 'staple-potato',
      stapleGrams: 200,
    })
  })

  it('rolls one recommended food for each part of a meal', () => {
    const plate = rollPlate({ kind: 'meal', rng: () => 0 })
    expect(plate.lines.map((line) => findFood(line.foodId)?.group)).toEqual(['protein', 'vegetable', 'staple'])
    expect(plate.lines.every((line) => line.tier === 'recommended')).toBe(true)
  })

  it('rolls a single snack portion', () => {
    const plate = rollPlate({ kind: 'snack', rng: () => 0 })
    expect(plate.lines).toHaveLength(1)
    expect(findFood(plate.lines[0].foodId)?.group).toBe('snack')
  })

  it('can skip the plate that was just shown', () => {
    const first = rollPlate({ kind: 'meal', rng: () => 0 })
    let n = 0
    const second = rollPlate({
      kind: 'meal',
      excludeKey: first.key,
      rng: () => {
        n += 1
        return n <= 3 ? 0 : 0.5
      },
    })
    expect(second.key).not.toBe(first.key)
  })
})
