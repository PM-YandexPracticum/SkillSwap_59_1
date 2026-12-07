import { configureStore } from '@reduxjs/toolkit'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import notificationsReducer, {
  clearRead,
  markAllAsRead,
  markAsRead,
  proposeExchange,
  selectHasUnreadNotifications,
  selectIsExchangeProposed,
  selectNotifications,
  selectReadNotifications,
  selectRequests,
  selectUnreadNotifications,
  openNotificationsPanel,
  closeNotificationsPanel,
  selectIsNotificationsPanelOpen,
} from './notificationsSlice'
import type { NotificationsState } from './notificationsSlice'
import type { AppNotification, ExchangeRequest } from './types'

// фиксированное «текущее» время, чтобы сравнивать даты в тестах точно
const NOW = '2026-11-29T10:00:00.000Z'

// аргументы для proposeExchange
const proposeArgs = {
  fromUserId: 'user_1',
  skillId: 'skill_7',
  skillTitle: 'Игра на барабанах',
  recipientId: 'user_2',
}

// готовая заявка; в overrides меняем только нужные поля
const makeRequest = (overrides: Partial<ExchangeRequest> = {}): ExchangeRequest => ({
  id: 'req_1',
  skillId: 'skill_1',
  fromUserId: 'user_1',
  toUserId: 'user_9',
  status: 'pending',
  createdAt: NOW,
  updatedAt: NOW,
  ...overrides,
})

// готовое уведомление; в overrides меняем только нужные поля
const makeNotification = (overrides: Partial<AppNotification> = {}): AppNotification => ({
  id: 'notif_1',
  kind: 'exchangeProposed',
  relatedRequestId: 'req_1',
  skillTitle: 'Игра на барабанах',
  createdAt: NOW,
  isRead: false,
  ...overrides,
})

const emptyState: NotificationsState = { requests: [], items: [], isPanelOpen: false }

// в тестовой среде localStorage может отсутствовать, поэтому подменяем его
function createMemoryStorage() {
  const data = new Map<string, string>()

  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
    removeItem: (key: string) => {
      data.delete(key)
    },
    clear: () => data.clear(),
  }
}

// новый стор для каждого теста, читает localStorage при создании, как после перезагрузки
function createTestStore() {
  return configureStore({ reducer: { notifications: notificationsReducer } })
}

describe('notificationsSlice', () => {
  beforeEach(() => {
    // чистое хранилище перед каждым тестом
    vi.stubGlobal('localStorage', createMemoryStorage())
    // подменяем только Date, setTimeout остаётся настоящим
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(NOW))
  })

  afterEach(() => {
    // возвращаем настоящее время и localStorage
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  describe('панель уведомлений', () => {
    it('открывает и закрывает панель', () => {
      const store = createTestStore()

      expect(selectIsNotificationsPanelOpen(store.getState())).toBe(false)

      store.dispatch(openNotificationsPanel())

      expect(selectIsNotificationsPanelOpen(store.getState())).toBe(true)

      store.dispatch(closeNotificationsPanel())

      expect(selectIsNotificationsPanelOpen(store.getState())).toBe(false)
    })

    it('не сохраняет состояние открытия панели после перезагрузки', () => {
      const store = createTestStore()

      store.dispatch(openNotificationsPanel())

      expect(selectIsNotificationsPanelOpen(store.getState())).toBe(true)
      expect(selectIsNotificationsPanelOpen(createTestStore().getState())).toBe(false)
    })
  })

  describe('начальное состояние', () => {
    it('пустые списки, если в localStorage ничего нет', () => {
      expect(createTestStore().getState().notifications).toEqual(emptyState)
    })

    it('игнорирует повреждённые данные в localStorage', () => {
      localStorage.setItem(LOCAL_STORAGE_KEYS.REQUESTS, '{broken json')
      localStorage.setItem(LOCAL_STORAGE_KEYS.NOTIFICATIONS, JSON.stringify({ a: 1 }))

      expect(createTestStore().getState().notifications).toEqual(emptyState)
    })
  })

  describe('proposeExchange', () => {
    it('добавляет заявку со статусом pending и непрочитанное уведомление', async () => {
      const store = createTestStore()

      await store.dispatch(proposeExchange(proposeArgs))

      const { requests, items } = store.getState().notifications

      expect(requests).toEqual([
        {
          id: expect.any(String),
          skillId: 'skill_7',
          fromUserId: 'user_1',
          toUserId: 'user_2',
          status: 'pending',
          createdAt: NOW,
          updatedAt: NOW,
        },
      ])
      expect(items).toEqual([
        {
          id: expect.any(String),
          kind: 'exchangeProposed',
          relatedRequestId: requests[0].id,
          skillTitle: 'Игра на барабанах',
          createdAt: NOW,
          isRead: false,
        },
      ])
    })

    it('отклоняет повторное предложение того же пользователя на тот же навык', async () => {
      const store = createTestStore()

      await store.dispatch(proposeExchange(proposeArgs))
      const result = await store.dispatch(proposeExchange(proposeArgs))

      expect(proposeExchange.rejected.match(result)).toBe(true)
      expect(result.payload).toBe('already_proposed')
      expect(store.getState().notifications.requests).toHaveLength(1)
      expect(store.getState().notifications.items).toHaveLength(1)
    })

    it('разрешает другому пользователю предложить обмен на тот же навык', async () => {
      const store = createTestStore()

      await store.dispatch(proposeExchange(proposeArgs))
      await store.dispatch(proposeExchange({ ...proposeArgs, fromUserId: 'user_3' }))

      expect(store.getState().notifications.requests).toHaveLength(2)
    })

    it('ставит новое уведомление в начало списка', async () => {
      const store = createTestStore()

      await store.dispatch(proposeExchange(proposeArgs))
      await store.dispatch(
        proposeExchange({ ...proposeArgs, skillId: 'skill_8', skillTitle: 'Йога' }),
      )

      const titles = store.getState().notifications.items.map((i) => i.skillTitle)
      expect(titles).toEqual(['Йога', 'Игра на барабанах'])
    })
  })

  describe('действия с уведомлениями', () => {
    const state: NotificationsState = {
      isPanelOpen: false,
      requests: [
        makeRequest({ id: 'req_1', fromUserId: 'user_1' }),
        makeRequest({ id: 'req_2', fromUserId: 'user_2' }),
      ],
      items: [
        makeNotification({ id: 'notif_1', relatedRequestId: 'req_1' }),
        makeNotification({ id: 'notif_2', relatedRequestId: 'req_1', isRead: true }),
        makeNotification({ id: 'notif_3', relatedRequestId: 'req_2' }),
        makeNotification({ id: 'notif_4', relatedRequestId: 'req_2', isRead: true }),
      ],
    }

    it('markAsRead помечает прочитанным только выбранное уведомление', () => {
      const next = notificationsReducer(state, markAsRead('notif_1'))

      expect(next.items.map((i) => i.isRead)).toEqual([true, true, false, true])
    })

    it('markAsRead с неизвестным id ничего не меняет', () => {
      const next = notificationsReducer(state, markAsRead('нет_такого'))

      expect(next.items).toEqual(state.items)
    })

    it('markAllAsRead помечает прочитанными только уведомления этого пользователя', () => {
      const next = notificationsReducer(state, markAllAsRead('user_1'))

      expect(next.items.map((i) => i.isRead)).toEqual([true, true, false, true])
    })

    it('clearRead удаляет только просмотренные уведомления этого пользователя', () => {
      const next = notificationsReducer(state, clearRead('user_1'))

      expect(next.items.map((i) => i.id)).toEqual(['notif_1', 'notif_3', 'notif_4'])
    })

    it('clearRead не трогает заявки', () => {
      const next = notificationsReducer(state, clearRead('user_1'))

      expect(next.requests).toEqual(state.requests)
    })
  })

  describe('localStorage', () => {
    it('сохраняет заявки и уведомления и восстанавливает их в новом сторе', async () => {
      const store = createTestStore()
      await store.dispatch(proposeExchange(proposeArgs))

      const { requests, items } = store.getState().notifications

      expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.REQUESTS) ?? '[]')).toEqual(
        requests,
      )
      expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.NOTIFICATIONS) ?? '[]')).toEqual(
        items,
      )

      expect(createTestStore().getState().notifications).toEqual(store.getState().notifications)
    })

    it('сохраняет статус «прочитано» после перезагрузки', async () => {
      const store = createTestStore()
      await store.dispatch(proposeExchange(proposeArgs))

      store.dispatch(markAsRead(store.getState().notifications.items[0].id))

      expect(createTestStore().getState().notifications.items[0].isRead).toBe(true)
    })

    it('сохраняет результат очистки просмотренных', async () => {
      const store = createTestStore()
      await store.dispatch(proposeExchange(proposeArgs))

      store.dispatch(markAllAsRead('user_1'))
      store.dispatch(clearRead('user_1'))

      expect(createTestStore().getState().notifications.items).toEqual([])
    })
  })

  describe('селекторы', () => {
    const rootState = {
      notifications: {
        isPanelOpen: false,
        requests: [
          makeRequest({ id: 'req_1', fromUserId: 'user_1', skillId: 'skill_1' }),
          makeRequest({ id: 'req_2', fromUserId: 'user_2', skillId: 'skill_2' }),
        ],
        items: [
          makeNotification({ id: 'notif_1', relatedRequestId: 'req_1' }),
          makeNotification({ id: 'notif_2', relatedRequestId: 'req_1', isRead: true }),
          makeNotification({ id: 'notif_3', relatedRequestId: 'req_2' }),
          makeNotification({ id: 'notif_4', relatedRequestId: 'req_1' }),
          makeNotification({ id: 'notif_5', relatedRequestId: 'req_unknown' }),
        ],
      },
    }

    const ids = (list: { id: string }[]) => list.map((item) => item.id)

    it('возвращает заявки только этого пользователя', () => {
      expect(ids(selectRequests(rootState, 'user_1'))).toEqual(['req_1'])
      expect(ids(selectRequests(rootState, 'user_2'))).toEqual(['req_2'])
    })

    it('возвращает уведомления только этого пользователя и без «осиротевших»', () => {
      expect(ids(selectNotifications(rootState, 'user_1'))).toEqual([
        'notif_1',
        'notif_2',
        'notif_4',
      ])
      expect(ids(selectNotifications(rootState, 'user_2'))).toEqual(['notif_3'])
    })

    it('отдаёт непрочитанные уведомления («Новые»)', () => {
      expect(ids(selectUnreadNotifications(rootState, 'user_1'))).toEqual(['notif_1', 'notif_4'])
    })

    it('отдаёт просмотренные уведомления («Просмотренные»)', () => {
      expect(ids(selectReadNotifications(rootState, 'user_1'))).toEqual(['notif_2'])
      expect(selectReadNotifications(rootState, 'user_2')).toEqual([])
    })

    it('не пересоздаёт список, если стор и пользователь не менялись', () => {
      expect(selectUnreadNotifications(rootState, 'user_1')).toBe(
        selectUnreadNotifications(rootState, 'user_1'),
      )
    })

    it('показывает, есть ли непрочитанные (бейдж на колокольчике)', () => {
      expect(selectHasUnreadNotifications(rootState, 'user_1')).toBe(true)
      expect(selectHasUnreadNotifications(rootState, 'user_9')).toBe(false)

      const allRead = {
        notifications: {
          isPanelOpen: false,
          requests: rootState.notifications.requests,
          items: [makeNotification({ isRead: true })],
        },
      }
      expect(selectHasUnreadNotifications(allRead, 'user_1')).toBe(false)
    })

    it('показывает, предложил ли этот пользователь обмен на конкретный навык', () => {
      expect(selectIsExchangeProposed(rootState, 'user_1', 'skill_1')).toBe(true)
      expect(selectIsExchangeProposed(rootState, 'user_1', 'skill_2')).toBe(false)
      expect(selectIsExchangeProposed(rootState, 'user_2', 'skill_1')).toBe(false)
    })
  })
})
