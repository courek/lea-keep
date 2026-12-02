/** 输入和导入共用的范围，避免表单能存、备份却读不回来。 */
export const LIMITS = {
  age: { min: 15, max: 80 },
  heightCm: { min: 120, max: 230 },
  weightKg: { min: 30, max: 250 },
  calorieAdjustment: { min: -1500, max: 1500 },
  proteinGPerKg: { min: 1, max: 2.5 },
  carbShare: { min: 0, max: 100 },
  bodyFat: { min: 2, max: 70 },
  waistCm: { min: 40, max: 200 },
  kcal: { min: 0, max: 5000 },
  macro: { min: 0, max: 500 },
  carb: { min: 0, max: 800 },
  name: { min: 1, max: 40 },
} as const

export const MAX_IMPORT_BYTES = 2_000_000
