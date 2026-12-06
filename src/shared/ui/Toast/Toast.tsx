import cn from 'classnames'

import { Button } from '../Button'
import { Icon } from '../Icon'

import styles from './Toast.module.css'

type ToastProps = {
  message: string
  actionLabel?: string
  onAction?: () => void
  onClose: () => void
  className?: string
}

export function Toast({ message, actionLabel, onAction, onClose, className }: ToastProps) {
  const hasAction = Boolean(actionLabel && onAction)

  return (
    <div className={cn(styles.toast, className)} role="status">
      <div className={styles.content}>
        <Icon name="lightbulb" className={styles.icon} />
        <p className={styles.message}>{message}</p>
      </div>

      {hasAction && (
        <Button
          className={styles.action}
          label={actionLabel as string}
          mode="link"
          onClick={onAction as () => void}
        />
      )}

      <Button
        className={styles.close}
        label="Закрыть уведомление"
        mode="icon"
        iconName="close"
        isLabelHidden
        onClick={onClose}
      />
    </div>
  )
}
