import sprite from './sprite.svg?url'
import styles from './Icon.module.css'
import cn from 'classnames'

export type IconName =
  | 'bell'
  | 'clock'
  | 'close'
  | 'heart'
  | 'right'
  | 'logout'
  | 'moon'
  | 'sun'
  | 'search'
  | 'chevronDown'
  | 'briefcase'
  | 'palette'
  | 'globe'
  | 'book'
  | 'home'
  | 'leaf'
  | 'heart-filled'
  | 'eye'
  | 'eye-off'
  | 'google'
  | 'apple'
  | 'calendar'
  | 'gallery-edit'
  | 'edit'
  | 'add'
  | 'share'
  | 'more-square'
  | 'done'
  | 'bell-large'
  | 'request'
  | 'message-text'
  | 'user'
  | 'lightbulb'
  | 'lightbulb-large'
  | 'avatar-register'
  | 'add-image'
interface IconProps {
  name: IconName
  className?: string
}

export function Icon({ name, className }: IconProps) {
  return (
    <svg className={cn(styles.icon, className)} aria-hidden="true">
      <use href={`${sprite}#icon-${name}`} />
    </svg>
  )
}
