import { CALORIE_FLOOR, FAT_G_PER_KG, KCAL_PER_GRAM } from './constants'
import { calculateBmr, calculateTdee } from './energy'
import { roundTo } from './format'
import type { Plan, Profile } from './types'

/**
 * 页面上的等式固定为：每日目标 = 取整后的 TDEE + 热量调整。
 * 先分别取整再相加，避免 BMR、TDEE、目标三个数对不上。
 */
export function buildPlan(profile: Profile): Plan {
  const bmrRaw = calculateBmr(profile)
  const bmr = Math.round(bmrRaw)
  const tdee = Math.round(calculateTdee(bmrRaw, profile.activity))
  let calorieTarget = tdee + profile.calorieAdjustment
  let hitCalorieFloor = false
  const warnings: string[] = []

  if (calorieTarget < CALORIE_FLOOR) {
    calorieTarget = CALORIE_FLOOR
    hitCalorieFloor = true
    warnings.push('热量目标低于 800 千卡，已提升到 800。过低的热量不容易坚持，也不利于训练。')
  }

  const proteinGrams = roundTo(profile.weightKg * profile.proteinGPerKg, 1)
  const fatGrams = roundTo(profile.weightKg * FAT_G_PER_KG, 1)
  let proteinKcal = Math.round(proteinGrams * KCAL_PER_GRAM.protein)
  let fatKcal = Math.round(fatGrams * KCAL_PER_GRAM.fat)
  if (proteinKcal > calorieTarget) {
    proteinKcal = calorieTarget
    fatKcal = 0
    warnings.push('按当前体重算出的蛋白质，热量已经超过每日目标。碳水、脂肪先记为 0。可以把蛋白质系数调低，或把热量目标调高。')
  } else if (proteinKcal + fatKcal > calorieTarget) {
    fatKcal = calorieTarget - proteinKcal
    warnings.push('脂肪按每公斤 0.8 克计算后，加上蛋白质已经超过每日目标。脂肪先收到剩余热量里，主食记为 0。')
  }

  const carbKcal = calorieTarget - proteinKcal - fatKcal

  return {
    bmr,
    tdee,
    calorieTarget,
    hitCalorieFloor,
    warnings,
    macros: {
      protein: roundTo(proteinKcal / KCAL_PER_GRAM.protein, 1),
      carb: roundTo(carbKcal / KCAL_PER_GRAM.carb, 1),
      fat: roundTo(fatKcal / KCAL_PER_GRAM.fat, 1),
      proteinKcal,
      carbKcal,
      fatKcal,
    },
  }
}
