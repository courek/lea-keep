import { describe, expect, it } from 'vitest'
import { createDefaultProfile } from './defaults'
import { buildPlan } from './plan'
import type { Profile } from './types'

function profile(partial: Partial<Profile> = {}): Profile {
  return { ...createDefaultProfile(), ...partial }
}

describe('buildPlan', () => {
  it('uses body weight, body fat, and a 500 kcal cut', () => {
    const plan = buildPlan(profile({
      gender: 'male',
      weightKg: 68.8,
      bodyFatPercent: 19,
      activity: 'moderate',
      calorieAdjustment: -500,
      proteinGPerKg: 2.5,
    }))

    expect(plan.bmr).toBe(1569)
    expect(plan.tdee).toBe(2275)
    expect(plan.calorieTarget).toBe(1775)
    expect(plan.hitCalorieFloor).toBe(false)
    expect(plan.macros.protein).toBe(172)
    expect(plan.macros.proteinKcal).toBe(688)
    expect(plan.macros.fat).toBe(55)
    expect(plan.macros.fatKcal).toBe(495)
    expect(plan.macros.carbKcal).toBe(592)
    expect(plan.macros.carb).toBe(148)
    expect(plan.macros.proteinKcal + plan.macros.carbKcal + plan.macros.fatKcal).toBe(plan.calorieTarget)
  })

  it('does not let the calorie target fall below 800', () => {
    const plan = buildPlan(profile({ calorieAdjustment: -10000 }))
    expect(plan.hitCalorieFloor).toBe(true)
    expect(plan.calorieTarget).toBe(800)
    expect(plan.macros.proteinKcal + plan.macros.carbKcal + plan.macros.fatKcal).toBe(800)
  })

  it('drops carbs and fat when protein alone exceeds the target', () => {
    const plan = buildPlan(profile({
      weightKg: 100,
      proteinGPerKg: 2.5,
      calorieAdjustment: -3000,
    }))
    expect(plan.calorieTarget).toBe(800)
    expect(plan.macros.carb).toBe(0)
    expect(plan.macros.fat).toBe(0)
    expect(plan.macros.proteinKcal).toBe(plan.calorieTarget)
    expect(plan.warnings.some((warning) => warning.includes('蛋白质'))).toBe(true)
  })
})
