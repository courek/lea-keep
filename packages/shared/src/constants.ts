import type { ActivityLevel, Goal, MacroPreset, MealType } from './types'

/** 行为代谢 = 基础代谢 × 活跃度。每天消耗 = 基础代谢 + 行为代谢。 */
export const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 0.2,
  light: 0.3,
  moderate: 0.45,
  high: 0.55,
  extreme: 0.8,
}

/** Atwater 一般系数：蛋白质和碳水 4 千卡/克，脂肪 9 千卡/克 */
export const KCAL_PER_GRAM = {
  protein: 4,
  carb: 4,
  fat: 9,
} as const

export const CALORIE_FLOOR = 800

/** 脂肪按体重固定，每公斤 0.8 克。 */
export const FAT_G_PER_KG = 0.8

export const ACTIVITY_OPTIONS: Array<{
  id: ActivityLevel
  label: string
  hint: string
}> = [
  { id: 'sedentary', label: '懒人', hint: '几乎躺着，什么都不做' },
  { id: 'light', label: '清闲办公', hint: '办公室里偶尔处理一点事' },
  { id: 'moderate', label: '上班加训练', hint: '上一节私教，再上一天班' },
  { id: 'high', label: '私人教练', hint: '健身房教练这种工作量' },
  { id: 'extreme', label: '长时间训练', hint: '每天训练两小时以上' },
]

export const GOAL_OPTIONS: Array<{ id: Goal; label: string; hint: string }> = [
  { id: 'cut', label: '减脂', hint: '比消耗少吃一些' },
  { id: 'maintain', label: '维持', hint: '吃掉大约全部消耗' },
  { id: 'bulk', label: '增肌', hint: '比消耗多吃一些' },
]

export const MACRO_PRESETS: Record<
  Exclude<MacroPreset, 'custom'>,
  { label: string; hint: string; proteinGPerKg: number; carbShareOfRemaining: number }
> = {
  balanced: {
    label: '保留肌肉',
    hint: '蛋白质 2.5 g/kg，脂肪固定 0.8 g/kg',
    proteinGPerKg: 2.5,
    carbShareOfRemaining: 55,
  },
  highProtein: {
    label: '一般',
    hint: '蛋白质 2.0 g/kg，脂肪仍是 0.8 g/kg',
    proteinGPerKg: 2.0,
    carbShareOfRemaining: 50,
  },
  lowCarb: {
    label: '少一些',
    hint: '不强调留肌肉时，蛋白质 1.5 g/kg',
    proteinGPerKg: 1.5,
    carbShareOfRemaining: 25,
  },
}

export const ADJUSTMENT_CHIPS = [-500, -300, 0, 100, 150] as const

export const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

export const MEAL_LABEL: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  meal4: '第4顿',
  meal5: '第5顿',
  snack: '加餐',
}

export const GOAL_LABEL: Record<Goal, string> = {
  cut: '减脂',
  maintain: '维持',
  bulk: '增肌',
}

export function defaultCalorieAdjustment(goal: Goal): number {
  if (goal === 'cut') return -500
  if (goal === 'bulk') return 150
  return 0
}
