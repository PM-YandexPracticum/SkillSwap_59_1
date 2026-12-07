import { useEffect, useRef, useState } from 'react'

import { selectUsers } from '@/entities/user'
import { selectAuthUser } from '@/features/auth'
import { Toast } from '@/shared/ui/Toast'
import { useAppDispatch, useAppSelector } from '@/store/hooks'

import {
  openNotificationsPanel,
  selectRequests,
  selectUnreadNotifications,
} from '../../model/notificationsSlice'
import type { AppNotification } from '../../model/types'

import styles from './NotificationToasts.module.css'

interface VisibleToasts {
  userId: string
  items: AppNotification[]
}

export function NotificationToasts() {
  const dispatch = useAppDispatch()
  const currentUser = useAppSelector(selectAuthUser)
  const currentUserId = currentUser?.id ?? null

  const users = useAppSelector(selectUsers)

  const requests = useAppSelector((state) =>
    selectRequests(state, currentUserId ?? ''),
  )

  const unreadNotifications = useAppSelector((state) =>
    selectUnreadNotifications(state, currentUserId ?? ''),
  )

  const seenNotifications = useRef<{
    userId: string
    ids: Set<string>
  } | null>(null)

  const [visibleToasts, setVisibleToasts] = useState<VisibleToasts>({
    userId: '',
    items: [],
  })

  useEffect(() => {
    if (!currentUserId) {
      seenNotifications.current = null
      setVisibleToasts({ userId: '', items: [] })
      return
    }

    const currentIds = new Set(
      unreadNotifications.map((notification) => notification.id),
    )

    // При первой загрузке запоминаем существующие уведомления,
    // но не показываем их повторно.
    if (seenNotifications.current?.userId !== currentUserId) {
      seenNotifications.current = {
        userId: currentUserId,
        ids: currentIds,
      }

      setVisibleToasts({
        userId: currentUserId,
        items: [],
      })

      return
    }

    // Показываем только уведомления,
    // появившиеся после первоначальной загрузки.
    const newNotifications = unreadNotifications.filter(
      (notification) =>
        !seenNotifications.current?.ids.has(notification.id),
    )

    newNotifications.forEach((notification) => {
      seenNotifications.current?.ids.add(notification.id)
    })

    setVisibleToasts((previous) => ({
      userId: currentUserId,
      items: [
        ...(previous.userId === currentUserId
          ? previous.items
          : []
        ).filter((notification) => currentIds.has(notification.id)),
        ...newNotifications,
      ],
    }))
  }, [currentUserId, unreadNotifications])

  const closeToast = (notificationId: string) => {
    setVisibleToasts((previous) => ({
      ...previous,
      items: previous.items.filter(
        (notification) => notification.id !== notificationId,
      ),
    }))
  }

  const handleAction = (notificationId: string) => {
    closeToast(notificationId)
    dispatch(openNotificationsPanel())
  }

  const items =
    visibleToasts.userId === currentUserId
      ? visibleToasts.items
      : []

  if (!currentUserId || items.length === 0) {
    return null
  }

  // Находим получателя обмена через связанную заявку.
  const requestsById = new Map(
    requests.map((request) => [request.id, request]),
  )

  const usersById = new Map(
    users.map((user) => [user.id, user.name]),
  )

  return (
    <div
      className={styles.container}
      role="region"
      aria-label="Всплывающие уведомления"
    >
      {items.map((notification) => {
        const request = requestsById.get(notification.relatedRequestId)

        const recipientName = request
          ? usersById.get(request.toUserId) ?? 'Пользователь'
          : 'Пользователь'

        return (
          <Toast
            key={notification.id}
            className={styles.toast}
            message={`Вы предложили обмен пользователю: ${recipientName}`}
            actionLabel="Перейти"
            onAction={() => handleAction(notification.id)}
            onClose={() => closeToast(notification.id)}
          />
        )
      })}
    </div>
  )
}
