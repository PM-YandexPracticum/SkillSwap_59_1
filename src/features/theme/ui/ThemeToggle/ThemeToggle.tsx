import { Button } from '@/shared/ui/Button'
import { useTheme } from '../../model/useTheme'
import styles from './ThemeToggle.module.css'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  const handleToggleTheme = () => {
    document.documentElement.classList.add('disable-transitions')
    toggleTheme()
    setTimeout(() => {
      document.documentElement.classList.remove('disable-transitions')
    }, 100)
  }

  return (
    <Button
      className={styles.toggle}
      label={isDark ? 'Включить светлую тему' : 'Включить темную тему'}
      mode="icon"
      iconName={isDark ? 'sun' : 'moon'}
      isLabelHidden
      onClick={handleToggleTheme}
    />
  )
}
