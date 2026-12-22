export type Gender = 'male' | 'female'

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'high' | 'extreme'

export type Goal = 'cut' | 'maintain' | 'bulk'

export type MacroPreset = 'balanced' | 'highProtein' | 'lowCarb' | 'custom'

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'meal4' | 'meal5' | 'snack'

export type MainMealCount = 3 | 4 | 5

export interface Profile {
  gender: Gender
  age: number
  heightCm: number
  weightKg: number
  activity: ActivityLevel
  goal: Goal
  /** 相对 TDEE 的热量调整，减脂为负数 */
  calorieAdjustment: number
  /** 每公斤体重的蛋白质克数。留肌肉用 2 到 2.5，建议 2.5 */
  proteinGPerKg: number
  /** 体脂率，用来取体脂系数。14%～20% 为 0.95 */
  bodyFatPercent: number
  targetWeightKg: number
  macroPreset: MacroPreset
  /** 旧存档字段。脂肪已改为每公斤 0.8 克，这个百分比不再参与计算。 */
  carbShareOfRemaining: number
  /** 用户确认过身体数据后为 true，之前界面会提示当前是示例 */
  customized: boolean
  /** 每天几顿主餐。加餐不占这里的名额 */
  mainMealCount: MainMealCount
}

export interface WeightEntry {
  id: string
  date: string
  weightKg: number
  bodyFatPercent?: number
  waistCm?: number
}

export interface MealEntry {
  id: string
  date: string
  meal: MealType
  name: string
  kcal: number
  protein: number
  carb: number
  fat: number
}

export interface Snapshot {
  version: 1
  profile: Profile
  weights: WeightEntry[]
  meals: MealEntry[]
  /** 标成放纵的日期。这些天不记饮食，也不进入热量平均 */
  freeDays: string[]
  /** 提前排好的菜单。到了当天会当成记录，除非那天改过 */
  plans: MealEntry[]
  /** 记录已经偏离计划的日期。这些天以 meals 为准 */
  customDays: string[]
}

export interface NutrientTotals {
  kcal: number
  protein: number
  carb: number
  fat: number
}

export interface MacroGrams {
  protein: number
  carb: number
  fat: number
  proteinKcal: number
  carbKcal: number
  fatKcal: number
}

export interface Plan {
  bmr: number
  tdee: number
  calorieTarget: number
  /** 目标被抬到 800 千卡下限时为 true，此时页面上的等式不再直接相加 */
  hitCalorieFloor: boolean
  macros: MacroGrams
  warnings: string[]
}
