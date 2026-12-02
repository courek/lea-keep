import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { MACRO_PRESETS, defaultCalorieAdjustment } from '@/domain/constants'
import { createDefaultProfile } from '@/domain/defaults'
import { buildPlan } from '@/domain/plan'
import type { MacroPreset, Profile } from '@/domain/types'

type Commit = () => void

export const useProfileStore = defineStore('profile', () => {
  const profile = ref<Profile>(createDefaultProfile())
  let onCommit: Commit | null = null
  const plan = computed(() => buildPlan(profile.value))

  function setOnCommit(listener: Commit) {
    onCommit = listener
  }

  function hydrate(next: Profile) {
    profile.value = next
  }

  function patch(partial: Partial<Profile>, options?: { touchCustomized?: boolean; silent?: boolean }) {
    const next: Profile = { ...profile.value, ...partial }
    if (partial.goal && partial.goal !== profile.value.goal && partial.calorieAdjustment === undefined) {
      next.calorieAdjustment = defaultCalorieAdjustment(partial.goal)
    }
    if (options?.touchCustomized !== false) next.customized = true
    profile.value = next
    if (!options?.silent) onCommit?.()
  }

  function applyPreset(preset: Exclude<MacroPreset, 'custom'>) {
    const item = MACRO_PRESETS[preset]
    patch({
      macroPreset: preset,
      proteinGPerKg: item.proteinGPerKg,
      carbShareOfRemaining: item.carbShareOfRemaining,
    })
  }

  function setMacros(partial: { proteinGPerKg?: number; carbShareOfRemaining?: number }) {
    const proteinGPerKg = partial.proteinGPerKg ?? profile.value.proteinGPerKg
    const carbShareOfRemaining = partial.carbShareOfRemaining ?? profile.value.carbShareOfRemaining
    patch({
      proteinGPerKg,
      carbShareOfRemaining,
      macroPreset: matchPreset(proteinGPerKg, carbShareOfRemaining),
    })
  }

  function acknowledge() {
    patch({})
  }

  return { profile, plan, setOnCommit, hydrate, patch, applyPreset, setMacros, acknowledge }
})

function matchPreset(proteinGPerKg: number, carbShareOfRemaining: number): MacroPreset {
  const keys = Object.keys(MACRO_PRESETS) as Array<Exclude<MacroPreset, 'custom'>>
  const found = keys.find((key) => {
    const item = MACRO_PRESETS[key]
    return item.proteinGPerKg === proteinGPerKg && item.carbShareOfRemaining === carbShareOfRemaining
  })
  return found ?? 'custom'
}
