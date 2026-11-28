import { configureStore } from '@reduxjs/toolkit'
import { act, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { AuthUser } from '@/shared/types'
import { authReducer, logout } from '../../model/authSlice'
import { PrivateRoute } from './PrivateRoute'

const authUser: AuthUser = {
  id: 'user_1',
  name: 'Олег',
  email: 'user_1@example.com',
  token: 'mock_token_user_1',
}

function renderRoutes(initialEntries: string[], user: AuthUser | null, initialIndex?: number) {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: { auth: { user } },
  })

  const router = createMemoryRouter(
    [
      { path: '/', element: <h1>Главная</h1> },
      { path: '/login', element: <h1>Вход</h1> },
      {
        element: <PrivateRoute />,
        children: [{ path: '/private', element: <h1>Закрытая страница</h1> }],
      },
    ],
    { initialEntries, initialIndex },
  )

  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  )

  return { store, router }
}

describe('PrivateRoute', () => {
  it('гость попадает на страницу входа', () => {
    const { router } = renderRoutes(['/private'], null)

    expect(screen.getByRole('heading', { name: 'Вход' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Закрытая страница' })).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('авторизованный пользователь попадает на защищённую страницу', () => {
    const { router } = renderRoutes(['/private'], authUser)

    expect(screen.getByRole('heading', { name: 'Закрытая страница' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Вход' })).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/private')
  })

  it('кнопка «назад» не возвращает гостя на защищённую страницу', async () => {
    const { router } = renderRoutes(['/', '/private'], null, 1)

    expect(router.state.location.pathname).toBe('/login')

    await act(async () => {
      await router.navigate(-1)
    })

    expect(router.state.location.pathname).toBe('/')
    expect(screen.getByRole('heading', { name: 'Главная' })).toBeInTheDocument()
  })

  it('закрывает страницу, когда пользователь выходит из аккаунта', () => {
    const { store, router } = renderRoutes(['/private'], authUser)

    expect(screen.getByRole('heading', { name: 'Закрытая страница' })).toBeInTheDocument()

    act(() => {
      store.dispatch(logout())
    })

    expect(screen.getByRole('heading', { name: 'Вход' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })
})
