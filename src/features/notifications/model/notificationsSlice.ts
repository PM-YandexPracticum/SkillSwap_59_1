import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import type { AppNotification, ExchangeRequest } from './types'

export interface NotificationsState {
  requests: ExchangeRequest[]
  items: AppNotification[]
  isPanelOpen: boolean
}

interface StateWithNotifications {
  notifications: NotificationsState
}

export interface ProposeExchangeArgs {
  fromUserId: string
  skillId: string
  skillTitle: string
  recipientId: string
}

export type ProposeExchangeError = 'already_proposed'

const loadList = <T>(key: string): T[] => {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

const saveList = (key: string, list: unknown[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch {
    // хранилище недоступно, приложение продолжает работать без сохранения
  }
}

const persist = (state: NotificationsState) => {
  saveList(LOCAL_STORAGE_KEYS.REQUESTS, state.requests)
  saveList(LOCAL_STORAGE_KEYS.NOTIFICATIONS, state.items)
}

const createId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`

// уведомление хранит только relatedRequestId, поэтому владельца берём из заявки
const getUserRequestIds = (state: NotificationsState, userId: string) =>
  new Set(
    state.requests.filter((request) => request.fromUserId === userId).map((request) => request.id),
  )

const getInitialState = (): NotificationsState => ({
  requests: loadList<ExchangeRequest>(LOCAL_STORAGE_KEYS.REQUESTS),
  items: loadList<AppNotification>(LOCAL_STORAGE_KEYS.NOTIFICATIONS),
  isPanelOpen: false,
})

const selectAllRequests = (state: StateWithNotifications) => state.notifications.requests

const selectAllItems = (state: StateWithNotifications) => state.notifications.items

const selectUserIdArg = (_state: StateWithNotifications, userId: string) => userId

export const selectRequests = createSelector(
  [selectAllRequests, selectUserIdArg],
  (requests, userId) => requests.filter((request) => request.fromUserId === userId),
)

export const selectNotifications = createSelector(
  [selectAllItems, selectRequests],
  (items, requests) => {
    const requestIds = new Set(requests.map((request) => request.id))
    return items.filter((item) => requestIds.has(item.relatedRequestId))
  },
)

export const selectUnreadNotifications = createSelector([selectNotifications], (items) =>
  items.filter((item) => !item.isRead),
)

export const selectReadNotifications = createSelector([selectNotifications], (items) =>
  items.filter((item) => item.isRead),
)

export const selectHasUnreadNotifications = createSelector(
  [selectUnreadNotifications],
  (items) => items.length > 0,
)

export const selectIsNotificationsPanelOpen = (state: StateWithNotifications) =>
  state.notifications.isPanelOpen

export const selectIsExchangeProposed = (
  state: StateWithNotifications,
  userId: string,
  skillId: string,
) => selectRequests(state, userId).some((request) => request.skillId === skillId)

export const proposeExchange = createAsyncThunk<
  { request: ExchangeRequest; notification: AppNotification },
  ProposeExchangeArgs,
  { state: StateWithNotifications; rejectValue: ProposeExchangeError }
>(
  'notifications/proposeExchange',
  async ({ fromUserId, skillId, skillTitle, recipientId }, { getState, rejectWithValue }) => {
    if (selectIsExchangeProposed(getState(), fromUserId, skillId)) {
      return rejectWithValue('already_proposed')
    }

    const now = new Date().toISOString()

    const request: ExchangeRequest = {
      id: createId('req'),
      skillId,
      fromUserId,
      toUserId: recipientId,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    }

    const notification: AppNotification = {
      id: createId('notif'),
      kind: 'exchangeProposed',
      relatedRequestId: request.id,
      skillTitle,
      createdAt: now,
      isRead: false,
    }

    return { request, notification }
  },
)

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: getInitialState,
  reducers: {
    openNotificationsPanel(state) {
      state.isPanelOpen = true
    },

    closeNotificationsPanel(state) {
      state.isPanelOpen = false
    },

    markAsRead(state, action: PayloadAction<string>) {
      const notification = state.items.find((item) => item.id === action.payload)

      if (notification) {
        notification.isRead = true
        persist(state)
      }
    },

    markAllAsRead(state, action: PayloadAction<string>) {
      const requestIds = getUserRequestIds(state, action.payload)

      state.items.forEach((item) => {
        if (requestIds.has(item.relatedRequestId)) item.isRead = true
      })
      persist(state)
    },

    clearRead(state, action: PayloadAction<string>) {
      const requestIds = getUserRequestIds(state, action.payload)

      state.items = state.items.filter(
        (item) => !(item.isRead && requestIds.has(item.relatedRequestId)),
      )
      persist(state)
    },
  },
  extraReducers: (builder) => {
    builder.addCase(proposeExchange.fulfilled, (state, action) => {
      state.requests.push(action.payload.request)
      state.items.unshift(action.payload.notification)
      persist(state)
    })
    .addCase('auth/resetAuthUser', (state) => {
      state.isPanelOpen = false
    })
    .addCase('auth/setAuthUser', (state) => {
      state.isPanelOpen = false
    })
  },
})

export const {
  markAsRead,
  markAllAsRead,
  clearRead,
  openNotificationsPanel,
  closeNotificationsPanel,
} = notificationsSlice.actions

export default notificationsSlice.reducer
