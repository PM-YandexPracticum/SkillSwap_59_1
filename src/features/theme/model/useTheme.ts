import { useEffect, useState } from 'react'
import { applyTheme, getStoredTheme, saveTheme } from './themeUtils'
import type { Theme } from './themeUtils'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getStoredTheme)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'

    setTheme(nextTheme)
    saveTheme(nextTheme)
  }

  return {
    theme,
    toggleTheme,
  }
}
