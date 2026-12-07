import { configureStore } from '@reduxjs/toolkit'
import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ROUTES } from '@/shared/lib/constants'
import notificationsReducer from '../../model/notificationsSlice'
import type { AppNotification, ExchangeRequest } from '../../model/types'
import { NotificationsWidget } from './NotificationsWidget'

const CURRENT_USER = 'user_1'

const users = [
  { id: 'user_2', name: 'Николай' },
  { id: 'user_3', name: 'Мария' },
]

const makeRequest = (id: string, toUserId: string, skillId: string) =>
  ({
    id,
    skillId,
    fromUserId: CURRENT_USER,
    toUserId,
    status: 'pending',
    createdAt: '2026-11-29T10:00:00.000Z',
    updatedAt: '2026-11-29T10:00:00.000Z',
  }) as ExchangeRequest

const makeNotification = (
  id: string,
  relatedRequestId: string,
  isRead: boolean,
): AppNotification => ({
  id,
  kind: 'exchangeProposed',
  relatedRequestId,
  skillTitle: 'Игра на барабанах',
  createdAt: '2026-11-29T10:00:00.000Z',
  isRead,
})

function createStore(items: AppNotification[]) {
  return configureStore({
    reducer: { notifications: notificationsReducer },
    preloadedState: {
      notifications: {
        requests: [
          makeRequest('req_1', 'user_2', 'skill_1'),
          makeRequest('req_2', 'user_3', 'skill_2'),
        ],
        items,
        isPanelOpen: false,
      },
    },
  })
}

function SkillPage() {
  const { id } = useParams()
  return <h1>Навык: {id}</h1>
}

function renderWidget(items: AppNotification[], onClose = vi.fn()) {
  const store = createStore(items)

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="/"
            element={
              <NotificationsWidget
                currentUserId={CURRENT_USER}
                users={users}
                onClose={onClose}
              />
            }
          />
          <Route path={ROUTES.SKILL} element={<SkillPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )

  return { store, onClose }
}

const mixedItems = [
  makeNotification('notif_1', 'req_1', false),
  makeNotification('notif_2', 'req_2', true),
]

describe('NotificationsWidget', () => {
  beforeEach(() => {
    // в Node-окружении может не быть localStorage, а слайс пишет в него
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    })
  })

  it('показывает обе секции и имена получателей', () => {
    renderWidget(mixedItems)

    expect(
      screen.getByRole('heading', { name: 'Новые уведомления' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Просмотренные' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Николай/)).toBeInTheDocument()
    expect(screen.getByText(/Мария/)).toBeInTheDocument()
  })

  it('показывает сообщение, если уведомлений нет', () => {
    renderWidget([])

    expect(screen.getByText('Уведомлений пока нет')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Новые уведомления' }),
    ).not.toBeInTheDocument()
  })

  it('«Прочитать все» помечает новые уведомления прочитанными', () => {
    const { store } = renderWidget(mixedItems)

    fireEvent.click(screen.getByRole('button', { name: 'Прочитать все' }))

    expect(
      store.getState().notifications.items.every((item) => item.isRead),
    ).toBe(true)
    expect(
      screen.queryByRole('heading', { name: 'Новые уведомления' }),
    ).not.toBeInTheDocument()
  })

  it('«Очистить» удаляет просмотренные и оставляет новые', () => {
    const { store } = renderWidget(mixedItems)

    fireEvent.click(screen.getByRole('button', { name: 'Очистить' }))

    expect(store.getState().notifications.items).toHaveLength(1)
    expect(store.getState().notifications.items[0].id).toBe('notif_1')
    expect(screen.queryByText(/Мария/)).not.toBeInTheDocument()
  })

  it('по «Перейти» отмечает прочитанным, открывает навык и закрывает виджет', () => {
    const { store, onClose } = renderWidget(mixedItems)

    fireEvent.click(screen.getByRole('button', { name: 'Перейти' }))

    expect(store.getState().notifications.items[0].isRead).toBe(true)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(
      screen.getByRole('heading', { name: 'Навык: skill_1' }),
    ).toBeInTheDocument()
  })
})
