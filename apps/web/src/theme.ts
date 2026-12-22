export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'lea-keep.theme'

const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: '#f5f5f7',
  dark: '#0b0b0d',
}

export function readThemePreference(): ThemePreference {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY)
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw
  } catch {
    /* ignore private mode */
  }
  return 'system'
}

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference === 'light' || preference === 'dark') return preference
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(preference: ThemePreference) {
  const resolved = resolveTheme(preference)
  const root = document.documentElement
  root.dataset.theme = resolved
  root.style.colorScheme = resolved
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', THEME_COLORS[resolved])
  window.dispatchEvent(new Event('lea-theme'))
}

export function initTheme() {
  applyTheme(readThemePreference())
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const onChange = () => {
    if (readThemePreference() === 'system') applyTheme('system')
  }
  media.addEventListener('change', onChange)
}
