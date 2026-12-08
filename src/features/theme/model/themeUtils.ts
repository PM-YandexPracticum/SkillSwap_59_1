import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'

export type Theme = 'light' | 'dark'

export function getStoredTheme(): Theme {
  try {
    const theme = localStorage.getItem(LOCAL_STORAGE_KEYS.THEME)

    return theme === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEYS.THEME, theme)
  } catch {
    // Переключение темы работает даже при недоступном localStorage
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
}
