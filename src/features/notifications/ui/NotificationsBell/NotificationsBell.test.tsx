import { configureStore } from '@reduxjs/toolkit'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { authReducer, logout } from '@/features/auth'
import { clearAuthUser, saveAuthUser } from '@/features/auth/model/authUtils'
import { usersReducer } from '@/entities/user'
import { useAppDispatch } from '@/store/hooks'

import notificationsReducer, { openNotificationsPanel } from '../../model/notificationsSlice'
import type { AppNotification, ExchangeRequest } from '../../model/types'

import { NotificationsBell } from './NotificationsBell'

const currentUser = {
  id: 'user_1',
  name: 'Олег',
  email: 'oleg@example.com',
}

const request: ExchangeRequest = {
  id: 'req_1',
  skillId: 'skill_1',
  fromUserId: currentUser.id,
  toUserId: 'user_2',
  status: 'pending',
  createdAt: '2026-12-06T10:00:00.000Z',
  updatedAt: '2026-12-06T10:00:00.000Z',
}

const notification: AppNotification = {
  id: 'notif_1',
  kind: 'exchangeProposed',
  relatedRequestId: request.id,
  skillTitle: 'Игра на барабанах',
  createdAt: '2026-12-06T10:00:00.000Z',
  isRead: false,
}

function ExternalTrigger() {
  const dispatch = useAppDispatch()

  return (
    <button type="button" onClick={() => dispatch(openNotificationsPanel())}>
      Открыть уведомления
    </button>
  )
}

function setup(items: AppNotification[] = [], authorized = true) {
  if (authorized) saveAuthUser(currentUser)

  const store = configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
      notifications: notificationsReducer,
    },
    preloadedState: {
      notifications: {
        requests: [request],
        items,
        isPanelOpen: false,
      },
    },
  })

  const user = userEvent.setup()

  render(
    <Provider store={store}>
      <MemoryRouter>
        <NotificationsBell />
        <ExternalTrigger />
        <button type="button">Вне панели</button>
      </MemoryRouter>
    </Provider>,
  )

  return { user, store }
}

const getBell = () => screen.getByRole('button', { name: 'Уведомления' })

const queryIndicator = () =>
  screen.queryByRole('img', {
    name: 'Есть непрочитанные уведомления',
  })

describe('NotificationsBell', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    clearAuthUser()
    localStorage.clear()
  })

  it('не отображается у гостя', () => {
    setup([], false)

    expect(screen.queryByRole('button', { name: 'Уведомления' })).not.toBeInTheDocument()
  })

  it('показывает индикатор при наличии непрочитанных уведомлений', () => {
    setup([notification])

    expect(queryIndicator()).toBeInTheDocument()
  })

  it.each([[], [{ ...notification, isRead: true }]])(
    'не показывает индикатор без непрочитанных уведомлений',
    (...items) => {
      setup(items)

      expect(queryIndicator()).not.toBeInTheDocument()
    },
  )

  it('открывает и закрывает панель по клику', async () => {
    const { user } = setup()

    expect(getBell()).toHaveAttribute('aria-expanded', 'false')

    await user.click(getBell())

    expect(getBell()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Уведомлений пока нет')).toBeInTheDocument()

    await user.click(getBell())

    expect(getBell()).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Уведомлений пока нет')).not.toBeInTheDocument()
  })

  it('закрывает панель по Escape и возвращает фокус', async () => {
    const { user } = setup()

    await user.click(getBell())
    await user.keyboard('{Escape}')

    expect(getBell()).toHaveAttribute('aria-expanded', 'false')
    expect(getBell()).toHaveFocus()
  })

  it('закрывает панель при клике вне компонента', async () => {
    const { user } = setup()

    await user.click(getBell())
    await user.click(screen.getByRole('button', { name: 'Вне панели' }))

    expect(getBell()).toHaveAttribute('aria-expanded', 'false')
  })

  it('открывает панель из другого компонента', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: 'Открыть уведомления' }))

    expect(getBell()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Уведомлений пока нет')).toBeInTheDocument()
  })

  it('убирает индикатор после прочтения всех уведомлений', async () => {
    const { user } = setup([notification])

    await user.click(getBell())
    await user.click(screen.getByRole('button', { name: 'Прочитать все' }))

    expect(queryIndicator()).not.toBeInTheDocument()
    expect(getBell()).toHaveAttribute('aria-expanded', 'true')
  })

  it('сбрасывает состояние панели при выходе из аккаунта', async () => {
    const { user, store } = setup()

    await user.click(getBell())

    expect(store.getState().notifications.isPanelOpen).toBe(true)

    // Проверяем сброс состояния через существующее действие авторизации
    act(() => {
      store.dispatch(logout())
    })

    expect(store.getState().notifications.isPanelOpen).toBe(false)
  })
})
