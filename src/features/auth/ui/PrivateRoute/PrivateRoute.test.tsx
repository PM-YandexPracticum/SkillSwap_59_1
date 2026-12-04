import { configureStore } from '@reduxjs/toolkit'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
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

function CurrentPath() {
  const { pathname } = useLocation()

  return <p data-testid="current-path">{pathname}</p>
}

function LocationState() {
  const { state } = useLocation()

  return (
    <p data-testid="location-state">
      {JSON.stringify(state)}
    </p>
  )
}

function BackButton() {
  const navigate = useNavigate()

  return <button onClick={() => navigate(-1)}>Назад</button>
}

function renderRoutes(initialEntries: string[], user: AuthUser | null, initialIndex?: number) {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: { auth: { user } },
  })

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries} initialIndex={initialIndex}>
        <CurrentPath />
        <LocationState />
        <BackButton />
        <Routes>
          <Route path="/" element={<h1>Главная</h1>} />
          <Route path="/login" element={<h1>Вход</h1>} />
          <Route element={<PrivateRoute />}>
            <Route path="/private" element={<h1>Закрытая страница</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  )

  return { store }
}

describe('PrivateRoute', () => {
  it('гость попадает на страницу входа', () => {
    renderRoutes(['/private'], null)

    expect(screen.getByRole('heading', { name: 'Вход' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Закрытая страница' })).not.toBeInTheDocument()
    expect(screen.getByTestId('current-path')).toHaveTextContent('/login')
  })

  it('авторизованный пользователь попадает на защищённую страницу', () => {
    renderRoutes(['/private'], authUser)

    expect(screen.getByRole('heading', { name: 'Закрытая страница' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Вход' })).not.toBeInTheDocument()
    expect(screen.getByTestId('current-path')).toHaveTextContent('/private')
  })

  it('кнопка «назад» не возвращает гостя на защищённую страницу', async () => {
    const user = userEvent.setup()

    renderRoutes(['/', '/private'], null, 1)

    expect(screen.getByTestId('current-path')).toHaveTextContent('/login')

    await user.click(screen.getByRole('button', { name: 'Назад' }))

    expect(screen.getByTestId('current-path')).toHaveTextContent('/')
    expect(screen.getByRole('heading', { name: 'Главная' })).toBeInTheDocument()
  })

  it('закрывает страницу, когда пользователь выходит из аккаунта', () => {
    const { store } = renderRoutes(['/private'], authUser)

    expect(screen.getByRole('heading', { name: 'Закрытая страница' })).toBeInTheDocument()

    act(() => {
      store.dispatch(logout())
    })

    expect(screen.getByRole('heading', { name: 'Вход' })).toBeInTheDocument()
    expect(screen.getByTestId('current-path')).toHaveTextContent('/login')
  })
  
  it('сохраняет исходный URL при перенаправлении гостя на вход', () => {
    renderRoutes(['/private?sort=new#skills'], null)

    expect(
      screen.getByRole('heading', { name: 'Вход' }),
    ).toBeInTheDocument()

    expect(
      screen.getByTestId('current-path'),
    ).toHaveTextContent('/login')

    expect(
      screen.getByTestId('location-state'),
    ).toHaveTextContent(
      JSON.stringify({ from: '/private?sort=new#skills' }),
    )
  })
})
