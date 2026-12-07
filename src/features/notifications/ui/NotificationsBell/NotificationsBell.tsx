import { useEffect, useRef } from 'react'
import { selectAuthUser } from '@/features/auth'
import { selectUsers } from '@/entities/user'
import { Button } from '@/shared/ui/Button'
import { useAppDispatch, useAppSelector } from '@/store/hooks'

import {
  closeNotificationsPanel,
  openNotificationsPanel,
  selectHasUnreadNotifications,
  selectIsNotificationsPanelOpen,
} from '../../model/notificationsSlice'
import { NotificationsWidget } from '../NotificationsWidget'

import styles from './NotificationsBell.module.css'

export function NotificationsBell() {
  const dispatch = useAppDispatch()
  const currentUser = useAppSelector(selectAuthUser)
  const users = useAppSelector(selectUsers)
  const isOpen = useAppSelector(selectIsNotificationsPanelOpen)

  const hasUnread = useAppSelector((state) =>
    currentUser ? selectHasUnreadNotifications(state, currentUser.id) : false,
  )

  const wrapperRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen || !currentUser) return

    const handleMouseDown = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        dispatch(closeNotificationsPanel())
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dispatch(closeNotificationsPanel())
        triggerRef.current?.querySelector('button')?.focus()
      }
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, currentUser, dispatch])

  if (!currentUser) return null

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <div className={styles.trigger} ref={triggerRef}>
        <Button
          label="Уведомления"
          mode="icon"
          iconName="bell"
          isLabelHidden
          aria-expanded={isOpen}
          onClick={() => dispatch(isOpen ? closeNotificationsPanel() : openNotificationsPanel())}
        />

        {hasUnread && (
          <span
            className={styles.indicator}
            role="img"
            aria-label="Есть непрочитанные уведомления"
          />
        )}
      </div>

      {isOpen && (
        <div className={styles.panel}>
          <NotificationsWidget
            currentUserId={currentUser.id}
            users={users}
            onClose={() => dispatch(closeNotificationsPanel())}
          />
        </div>
      )}
    </div>
  )
}
