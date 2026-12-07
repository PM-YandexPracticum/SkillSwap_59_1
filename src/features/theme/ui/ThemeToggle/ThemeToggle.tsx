import { Button } from '@/shared/ui/Button'
import { useTheme } from '../../model/useTheme'
import styles from './ThemeToggle.module.css'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <Button
      className={styles.toggle}
      label={isDark ? 'Включить светлую тему' : 'Включить темную тему'}
      mode="icon"
      iconName={isDark ? 'sun' : 'moon'}
      isLabelHidden
      onClick={toggleTheme}
    />
  )
}
