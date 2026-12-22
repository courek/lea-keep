import { MACRO_PRESETS } from './constants'
import type { Profile } from './types'

export function createDefaultProfile(): Profile {
  const preset = MACRO_PRESETS.balanced
  return {
    gender: 'male',
    age: 28,
    heightCm: 175,
    weightKg: 75,
    activity: 'moderate',
    goal: 'cut',
    calorieAdjustment: -500,
    proteinGPerKg: preset.proteinGPerKg,
    bodyFatPercent: 18,
    targetWeightKg: 70,
    macroPreset: 'balanced',
    carbShareOfRemaining: preset.carbShareOfRemaining,
    customized: false,
    mainMealCount: 3,
  }
}
