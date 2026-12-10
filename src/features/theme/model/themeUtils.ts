import { getStorageItem, setStorageItem } from '@/shared/lib/storage'

export type Theme = 'light' | 'dark'

export function getStoredTheme(): Theme {
  try {
    const theme = getStorageItem('THEME', null)

    return theme === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function saveTheme(theme: Theme): void {
  try {
    setStorageItem<Theme>('THEME', theme)
  } catch {
    // Переключение темы работает даже при недоступном localStorage
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
}
