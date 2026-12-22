import { ACTIVITY_FACTOR } from './constants'
import type { ActivityLevel, Gender } from './types'

export interface BmrInput {
  gender: Gender
  weightKg: number
  bodyFatPercent: number
}

/** 男 1，女 0.9。 */
export function genderFactor(gender: Gender): number {
  return gender === 'male' ? 1 : 0.9
}

/**
 * 10%～14% 为 1，14%～20% 为 0.95，20% 及以上为 0.9。
 * 低于 14% 按精瘦的 1 算。
 */
export function bodyFatFactor(percent: number): number {
  if (percent < 14) return 1
  if (percent < 20) return 0.95
  return 0.9
}

/** 基础代谢 = 体重 × 24 × 性别系数 × 体脂系数。 */
export function calculateBmr(input: BmrInput): number {
  return input.weightKg * 24 * genderFactor(input.gender) * bodyFatFactor(input.bodyFatPercent)
}

/** 每天消耗 = 基础代谢 + 基础代谢 × 活跃度。 */
export function calculateTdee(bmr: number, activity: ActivityLevel): number {
  return bmr + bmr * ACTIVITY_FACTOR[activity]
}
