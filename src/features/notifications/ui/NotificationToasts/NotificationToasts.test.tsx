import { configureStore } from '@reduxjs/toolkit'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { beforeEach, describe, expect, it } from 'vitest'

import { usersReducer } from '@/entities/user'
import { authReducer } from '@/features/auth'
import { saveAuthUser } from '@/features/auth/model/authUtils'
import type { User } from '@/shared/types'

import notificationsReducer, {
  proposeExchange,
  selectUnreadNotifications,
} from '../../model/notificationsSlice'

import { NotificationToasts } from './NotificationToasts'

const currentUser = {
  id: 'user_1',
  name: 'Анна',
  email: 'anna@example.com',
}

const recipient: User = {
  id: 'user_2',
  name: 'Владислава',
  email: 'vladislava@example.com',
  password: 'password123',
  birthDate: '2000-01-01',
  gender: 'женский',
  cityId: 'city_1',
  avatarUrl: null,
  wantsToLearn: [],
  likesCount: 0,
  createdAt: '2026-12-01T10:00:00.000Z',
}

function createStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      users: usersReducer,
      notifications: notificationsReducer,
    },
    preloadedState: {
      users: {
        items: [recipient],
        status: 'succeeded' as const,
        error: null,
      },
    },
  })
}

type TestStore = ReturnType<typeof createStore>

function renderToasts(store: TestStore) {
  return render(
    <Provider store={store}>
      <NotificationToasts />
    </Provider>,
  )
}

function setup(authorized = true) {
  if (authorized) {
    saveAuthUser(currentUser)
  }

  const store = createStore()
  const user = userEvent.setup()
  const view = renderToasts(store)

  return { store, user, ...view }
}

async function addNotification(
  store: TestStore,
  skillId: string,
  skillTitle: string,
  fromUserId = currentUser.id,
) {
  await act(async () => {
    await store.dispatch(
      proposeExchange({
        fromUserId,
        skillId,
        skillTitle,
        recipientId: recipient.id,
      }),
    )
  })
}

describe('NotificationToasts', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('не показывает тосты неавторизованному пользователю', async () => {
    const { store } = setup(false)

    await addNotification(store, 'skill_1', 'Английский язык')

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('не показывает старые уведомления при первой загрузке', async () => {
    saveAuthUser(currentUser)

    const store = createStore()

    await addNotification(store, 'skill_1', 'Английский язык')

    renderToasts(store)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('показывает новый тост с именем получателя обмена', async () => {
    const { store } = setup()

    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    await addNotification(store, 'skill_1', 'Английский язык')

    expect(
      screen.getByText(
        'Вы предложили обмен пользователю: Владислава',
      ),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Перейти' }),
    ).toBeInTheDocument()
  })

  it('показывает уведомления только текущего пользователя', async () => {
    const { store } = setup()

    await addNotification(
      store,
      'skill_2',
      'Игра на гитаре',
      'another_user',
    )

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('показывает несколько новых тостов одновременно', async () => {
    const { store } = setup()

    await addNotification(store, 'skill_1', 'Английский язык')
    await addNotification(store, 'skill_2', 'Игра на гитаре')

    expect(screen.getAllByRole('status')).toHaveLength(2)
  })

  it('закрывает тост по крестику, не отмечая уведомление прочитанным', async () => {
    const { store, user } = setup()

    await addNotification(store, 'skill_1', 'Английский язык')

    expect(screen.getByRole('status')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: 'Закрыть уведомление',
      }),
    )

    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    expect(
      selectUnreadNotifications(store.getState(), currentUser.id),
    ).toHaveLength(1)
  })

  it('по кнопке Перейти закрывает тост и открывает панель', async () => {
    const { store, user } = setup()

    await addNotification(store, 'skill_1', 'Английский язык')

    await user.click(
      screen.getByRole('button', { name: 'Перейти' }),
    )

    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    expect(store.getState().notifications.isPanelOpen).toBe(true)

    expect(
      selectUnreadNotifications(store.getState(), currentUser.id),
    ).toHaveLength(1)
  })

  it('не показывает старые тосты повторно после перезагрузки', async () => {
    const { store, unmount } = setup()

    await addNotification(store, 'skill_1', 'Английский язык')

    expect(screen.getByRole('status')).toBeInTheDocument()

    unmount()

    const reloadedStore = createStore()

    renderToasts(reloadedStore)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
