import { render, screen, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRouter } from './RouterProvider'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { authReducer } from '@/features/auth'
import { notificationsReducer } from '@/features/notifications'
import { usersReducer } from '@/entities/user'
import type { AuthUser } from '@/shared/types'

const state = vi.hoisted(() => ({ shouldThrow: false }))

vi.mock('@/pages/CatalogPage', () => ({
  default: () => {
    if (state.shouldThrow) throw new Error('Test render failure')
    return <h1>Каталог</h1>
  },
}))

vi.mock('@/pages/ProfilePage', () => ({
  default: () => <h1>ProfilePage</h1>,
}))

vi.mock('@/pages/FavoritesPage', () => ({
  default: () => <h1>FavoritesPage</h1>,
}))

afterEach(() => {
  state.shouldThrow = false
  vi.restoreAllMocks()
})

describe('error pages', () => {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      filters: (state = { filters: { searchQuery: '' } }) => state,
      users: usersReducer,
      notifications: notificationsReducer,
    },
  })

  it('opens the 500 page and returns to the catalog', async () => {
    window.history.pushState({}, '', '/500')

    render(
      <Provider store={store}>
        <AppRouter />
      </Provider>,
    )

    expect(
      await screen.findByRole('heading', {
        name: 'На сервере произошла ошибка',
      }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'На главную' }))

    expect(
      await screen.findByRole('heading', { name: 'Каталог' }),
    ).toBeInTheDocument()

    expect(window.location.pathname).toBe('/')
  })

  it('shows the 404 page for an unknown address', async () => {
    window.history.pushState({}, '', '/unknown-page')

    render(
      <Provider store={store}>
        <AppRouter />
      </Provider>,
    )

    expect(
      await screen.findByRole('heading', { name: 'Страница не найдена' }),
    ).toBeInTheDocument()
  })

  it('shows the 500 page when a component fails during rendering', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    state.shouldThrow = true
    window.history.pushState({}, '', '/')

    render(
      <Provider store={store}>
        <AppRouter />
      </Provider>,
    )

    expect(
      await screen.findByRole('heading', {
        name: 'На сервере произошла ошибка',
      }),
    ).toBeInTheDocument()

    state.shouldThrow = false

    fireEvent.click(screen.getByRole('button', { name: 'На главную' }))

    expect(
      await screen.findByRole('heading', { name: 'Каталог' }),
    ).toBeInTheDocument()

    expect(window.location.pathname).toBe('/')
  })
})

describe('protected routes', () => {
  const authUser: AuthUser = {
    id: 'user_1',
    name: 'Олег',
    email: 'user_1@example.com',
    token: 'mock_token_user_1',
  }

  function renderApp(path: string, user: AuthUser | null) {
    const store = configureStore({
      reducer: {
        auth: authReducer,
        filters: (state = { filters: { searchQuery: '' } }) => state,
        users: usersReducer,
        notifications: notificationsReducer,
      },
      preloadedState: {
        auth: { user },
      },
    })

    window.history.pushState({}, '', path)

    render(
      <Provider store={store}>
        <AppRouter />
      </Provider>,
    )
  }

  it.each(['/profile', '/favorites', '/create'])(
    'redirects a guest from %s to the login page',
    async (path) => {
      renderApp(path, null)

      expect(
        await screen.findByRole('heading', {
          name: 'С возвращением в SkillSwap!',
        }),
      ).toBeInTheDocument()

      expect(window.location.pathname).toBe('/login')
    },
  )

  it.each([
    ['/profile', 'ProfilePage'],
    ['/favorites', 'FavoritesPage'],
    ['/create', 'CreateSkillPage'],
  ])('shows %s to an authorized user', async (path, title) => {
    renderApp(path, authUser)

    expect(
      await screen.findByRole('heading', { name: title }),
    ).toBeInTheDocument()

    expect(window.location.pathname).toBe(path)
  })
})
