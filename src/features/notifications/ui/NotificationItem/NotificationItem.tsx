import { Button } from '@/shared/ui/Button'
import { formatDate } from '@/shared/lib/helpers'
import type { AppNotification } from '../../model/types'
import styles from './NotificationItem.module.css'
import { Icon } from '@/shared/ui/Icon'

export interface NotificationItemProps extends Pick<
  AppNotification,
  'id' | 'isRead' | 'createdAt'
> {
  recipientName: string
  skillId: string
  onClick: (id: string, skillId: string) => void
}

function formatNotificationDate(createdAt: string): string {
  const date = new Date(createdAt)
  const today = new Date()
  const yesterday = new Date(today)

  yesterday.setDate(today.getDate() - 1)

  if (date.toDateString() === today.toDateString()) {
    return 'сегодня'
  }

  if (date.toDateString() === yesterday.toDateString()) {
    return 'вчера'
  }

  if (date.getFullYear() === today.getFullYear()) {
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'long',
    }).format(date)
  }

  return formatDate(createdAt)
}

export function NotificationItem({
  id,
  isRead,
  recipientName,
  skillId,
  createdAt,
  onClick,
}: NotificationItemProps) {
  return (
    <article className={styles.notification}>
      <div className={styles.content}>
        <div className={styles.messageGroup}>
          <Icon name="lightbulb-large" className={styles.icon} />

          <div className={styles.message}>
            <p className={styles.title} title={recipientName}>
              Вы предложили обмен пользователю: {recipientName}
            </p>
            <p className={styles.description}>Посмотрите детали на странице навыка</p>
          </div>
        </div>

        <time className={styles.date} dateTime={createdAt}>
          {formatNotificationDate(createdAt)}
        </time>
      </div>

      {!isRead && (
        <Button label="Перейти" className={styles.button} onClick={() => onClick(id, skillId)} />
      )}
    </article>
  )
}
