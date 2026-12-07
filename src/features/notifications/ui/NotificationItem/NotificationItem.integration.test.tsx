import { configureStore } from '@reduxjs/toolkit'
import { render, screen, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'
import { useAppSelector } from '@/store/hooks'
import notificationsReducer from '../../model/notificationsSlice'
import type { AppNotification } from '../../model/types'
import { useNotificationClick } from '../../model/useNotificationClick'
import { NotificationItem } from './NotificationItem'

const notification: AppNotification = {
  id: 'notif_1',
  kind: 'exchangeProposed',
  relatedRequestId: 'req_1',
  skillTitle: 'Игра на барабанах',
  createdAt: '2026-11-29T10:00:00.000Z',
  isRead: false,
}

function createTestStore() {
  return configureStore({
    reducer: {
      notifications: notificationsReducer,
    },
    preloadedState: {
      notifications: {
        isPanelOpen: false,
        requests: [],
        items: [
          notification,
          {
            ...notification,
            id: 'notif_2',
          },
        ],
      },
    },
  })
}

function TestNotification() {
  const item = useAppSelector((state) => state.notifications.items[0])
  const handleClick = useNotificationClick()

  return (
    <NotificationItem
      id={item.id}
      isRead={item.isRead}
      recipientName="Николай"
      skillId="skill_1"
      createdAt={item.createdAt}
      onClick={handleClick}
    />
  )
}

function TestSkillPage() {
  const { id } = useParams()

  return <h1>Навык: {id}</h1>
}

describe('NotificationItem — интеграция', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('помечает выбранное уведомление прочитанным и переходит на страницу навыка', () => {
    const store = createTestStore()

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<TestNotification />} />
            <Route path={ROUTES.SKILL} element={<TestSkillPage />} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    )

    expect(store.getState().notifications.items[0].isRead).toBe(false)

    fireEvent.click(screen.getByRole('button', { name: 'Перейти' }))

    expect(store.getState().notifications.items[0].isRead).toBe(true)
    expect(store.getState().notifications.items[1].isRead).toBe(false)

    expect(screen.getByRole('heading', { name: 'Навык: skill_1' })).toBeInTheDocument()
  })
})
