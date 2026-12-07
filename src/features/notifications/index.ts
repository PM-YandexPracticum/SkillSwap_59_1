export { default as notificationsReducer } from './model/notificationsSlice'

export {
  markAsRead,
  markAllAsRead,
  clearRead,
  proposeExchange,
  selectNotifications,
  selectRequests,
  selectUnreadNotifications,
  selectReadNotifications,
  selectHasUnreadNotifications,
  selectIsExchangeProposed,
  openNotificationsPanel,
  closeNotificationsPanel,
  selectIsNotificationsPanelOpen,
} from './model/notificationsSlice'

export type {
  NotificationsState,
  ProposeExchangeArgs,
  ProposeExchangeError,
} from './model/notificationsSlice'

export type { AppNotification, ExchangeRequest, NotificationKind } from './model/types'

export { NotificationItem } from './ui/NotificationItem'
export type { NotificationItemProps } from './ui/NotificationItem'
export { useNotificationClick } from './model/useNotificationClick'
export { NotificationsWidget } from './ui/NotificationsWidget'
export type { NotificationsWidgetProps } from './ui/NotificationsWidget'

export { NotificationsBell } from './ui/NotificationsBell'
