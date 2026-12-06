import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  clearRead,
  markAllAsRead,
  selectReadNotifications,
  selectRequests,
  selectUnreadNotifications,
} from '../../model/notificationsSlice'
import type { AppNotification } from '../../model/types'
import { useNotificationClick } from '../../model/useNotificationClick'
import { NotificationItem } from '../NotificationItem/NotificationItem'
import { Button } from '@/shared/ui/Button'
import styles from './NotificationsWidget.module.css'

// Локальный тип: нам из пользователя нужны только id и имя
// (так же сделано в buildUserCards, чтобы не связывать слои лишними импортами)
export interface NotificationsWidgetUser {
  id: string
  name: string
}

export interface NotificationsWidgetProps {
  currentUserId: string
  users: NotificationsWidgetUser[]
  onClose: () => void
}

export function NotificationsWidget({
  currentUserId,
  users,
  onClose,
}: NotificationsWidgetProps) {
  const dispatch = useAppDispatch()
  const handleNotificationClick = useNotificationClick()

  const unread = useAppSelector((state) =>
    selectUnreadNotifications(state, currentUserId),
  )
  const read = useAppSelector((state) =>
    selectReadNotifications(state, currentUserId),
  )
  const requests = useAppSelector((state) =>
    selectRequests(state, currentUserId),
  )

  // Map вместо find/includes по массиву: поиск за O(1)
  const requestsById = new Map(requests.map((request) => [request.id, request]))
  const usersById = new Map(users.map((user) => [user.id, user.name]))

  const handleClick = (id: string, skillId: string) => {
    handleNotificationClick(id, skillId)
    onClose()
  }

  const renderItem = (notification: AppNotification) => {
    const request = requestsById.get(notification.relatedRequestId)
    // Без заявки не знаем, на какой навык вести, поэтому пропускаем
    if (!request) return null

    return (
      <li key={notification.id}>
        <NotificationItem
          id={notification.id}
          isRead={notification.isRead}
          createdAt={notification.createdAt}
          recipientName={usersById.get(request.toUserId) ?? 'Пользователь'}
          skillId={request.skillId}
          onClick={handleClick}
        />
      </li>
    )
  }

  const isEmpty = unread.length === 0 && read.length === 0

  return (
    <section className={styles.widget} aria-label="Уведомления">
      {isEmpty && <p className={styles.empty}>Уведомлений пока нет</p>}

      {unread.length > 0 && (
        <div className={styles.section}>
          <div className={styles.header}>
            <h2 className={styles.title}>Новые уведомления</h2>
            <Button
              mode="link"
              label="Прочитать все"
              onClick={() => dispatch(markAllAsRead(currentUserId))}
            />
          </div>
          <ul className={styles.list}>{unread.map(renderItem)}</ul>
        </div>
      )}

      {read.length > 0 && (
        <div className={styles.section}>
          <div className={styles.header}>
            <h2 className={styles.title}>Просмотренные</h2>
            <Button
              mode="link"
              label="Очистить"
              onClick={() => dispatch(clearRead(currentUserId))}
            />
          </div>
          <ul className={styles.list}>{read.map(renderItem)}</ul>
        </div>
      )}
    </section>
  )
}