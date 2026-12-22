import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  applyTheme,
  readThemePreference,
  resolveTheme,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from '@/theme'

export const useThemeStore = defineStore('theme', () => {
  const preference = ref<ThemePreference>(readThemePreference())
  const resolved = computed(() => resolveTheme(preference.value))

  function setPreference(next: ThemePreference) {
    preference.value = next
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      /* ignore private mode */
    }
    applyTheme(next)
  }

  return { preference, resolved, setPreference }
})
