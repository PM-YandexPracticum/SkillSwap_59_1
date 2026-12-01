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
} from './model/notificationsSlice'

export type {
  NotificationsState,
  ProposeExchangeArgs,
  ProposeExchangeError,
} from './model/notificationsSlice'

export type {
  AppNotification,
  ExchangeRequest,
  NotificationKind,
} from './model/types'