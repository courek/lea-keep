import type { NutrientTotals } from '../types'

export type FoodTier = 'recommended' | 'everyday' | 'sparing'

export type FoodGroup = 'oil' | 'staple' | 'vegetable' | 'protein' | 'snack'

export type AmountUnit = '克' | '毫升'

export interface FoodPortion {
  label: string
  grams: number
}

export interface CatalogFood {
  id: string
  name: string
  group: FoodGroup
  tier: FoodTier
  hint: string
  unit: AmountUnit
  per100: NutrientTotals
  portions: FoodPortion[]
}

export const TIER_LABEL: Record<FoodTier, string> = {
  recommended: '推荐',
  everyday: '可用',
  sparing: '少用',
}

export const GROUP_LABEL: Record<FoodGroup, string> = {
  oil: '油',
  staple: '主食',
  vegetable: '青菜',
  protein: '肉蛋',
  snack: '零食',
}

export const GROUP_ORDER: FoodGroup[] = ['oil', 'staple', 'vegetable', 'protein', 'snack']
