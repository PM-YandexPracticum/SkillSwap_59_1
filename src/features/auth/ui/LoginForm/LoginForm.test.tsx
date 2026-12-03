import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { usersReducer } from '@/entities/user'
import type { User } from '@/shared/types'
import { ROUTES } from '@/shared/lib/constants'
import { authReducer, selectAuthUser } from '../../model/authSlice'
import { clearAuthUser, getAuthUser } from '../../model/authUtils'
import { LoginForm } from './LoginForm'

const INVALID_CREDENTIALS_ERROR = 'Email или пароль введен неверно'

function createUser(overrides: Partial<User> = {}): User {
  return {
    id: 'user_1',
    name: 'Анна',
    email: 'anna@example.com',
    password: 'password123',
    birthDate: '1990-01-01',
    gender: 'не указан',
    cityId: 'city_1',
    avatarUrl: null,
    wantsToLearn: [],
    likesCount: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

function LocationState() {
  const { state } = useLocation()

  return (
    <p data-testid="location-state">
      {JSON.stringify(state)}
    </p>
  )
}

function CurrentUrl() {
  const { pathname, search, hash } = useLocation()

  return (
    <p data-testid="current-url">
      {pathname + search + hash}
    </p>
  )
}

function BackButton() {
  const navigate = useNavigate()

  return (
    <button onClick={() => navigate(-1)}>
      Назад
    </button>
  )
}

function renderLoginForm(
  users: User[] = [createUser()],
  from?: string,
) {
  const store = configureStore({
    reducer: { users: usersReducer, auth: authReducer },
    preloadedState: {
      users: { items: users, status: 'succeeded' as const, error: null },
    },
  })

  render(
    <Provider store={store}>
      <MemoryRouter
        initialEntries={[
          ROUTES.ABOUT,
          {
            pathname: ROUTES.LOGIN,
            state: from ? { from } : null,
          },
        ]}
      >
        <CurrentUrl />
        <LocationState />
        <BackButton />

        <Routes>
          <Route path={ROUTES.LOGIN} element={<LoginForm />} />
          <Route path={ROUTES.HOME} element={<h1>Каталог</h1>} />
          <Route path={ROUTES.FAVORITES} element={<h1>Избранное</h1>} />
          <Route path={ROUTES.PROFILE} element={<h1>Профиль</h1>} />
          <Route path={ROUTES.CREATE} element={<h1>Создание навыка</h1>} />
          <Route path={ROUTES.SKILL} element={<h1>Страница навыка</h1>} />
          <Route path={ROUTES.REGISTER} element={<h1>Регистрация</h1>} />
          <Route path={ROUTES.ABOUT} element={<h1>О проекте</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )

  return store
}

describe('LoginForm', () => {
  beforeEach(() => {
    clearAuthUser()
  })

  it('показывает поля, кнопку входа и ссылку на регистрацию', () => {
    renderLoginForm()

    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Пароль')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'Войти' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Зарегистрироваться' })).toHaveAttribute('href', '/register')
  })

  it('не отправляет форму при нажатии на кнопки внешних сервисов', async () => {
    const user = userEvent.setup()
    renderLoginForm()

    await user.click(screen.getByRole('button', { name: 'Продолжить с Google' }))
    await user.click(screen.getByRole('button', { name: 'Продолжить с Apple' }))

    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('выполняет вход и переходит в каталог при верных email и пароле', async () => {
    const user = userEvent.setup()
    const store = renderLoginForm()

    await user.type(screen.getByLabelText('Email'), 'anna@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Войти' }))

    expect(await screen.findByRole('heading', { name: 'Каталог' })).toBeInTheDocument()

    expect(selectAuthUser(store.getState())).toEqual({
      id: 'user_1',
      name: 'Анна',
      email: 'anna@example.com',
      token: 'mock_token_user_1',
    })

    const storedUser = getAuthUser()
    expect(storedUser).toEqual({
      id: 'user_1',
      name: 'Анна',
      email: 'anna@example.com',
      token: 'mock_token_user_1',
    })
    expect(storedUser).not.toHaveProperty('password')

    expect(screen.getByTestId('current-url').textContent).toBe(ROUTES.HOME)
  })

  it('показывает ошибку при неверном пароле', async () => {
    const user = userEvent.setup()
    const store = renderLoginForm()

    await user.type(screen.getByLabelText('Email'), 'anna@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Войти' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(INVALID_CREDENTIALS_ERROR)
    expect(selectAuthUser(store.getState())).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Каталог' })).not.toBeInTheDocument()
  })

  it('показывает ошибку, если пользователь с таким email не найден', async () => {
    const user = userEvent.setup()
    const store = renderLoginForm()

    await user.type(screen.getByLabelText('Email'), 'unknown@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Войти' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(INVALID_CREDENTIALS_ERROR)
    expect(selectAuthUser(store.getState())).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Каталог' })).not.toBeInTheDocument()
  })

  it.each([
    [ROUTES.FAVORITES, 'Избранное'],
    [ROUTES.PROFILE, 'Профиль'],
    [ROUTES.CREATE, 'Создание навыка'],
    ['/skill/skill_1', 'Страница навыка'],
    ['/favorites?sort=new#skills', 'Избранное'],
  ])(
    'возвращает пользователя на %s после успешного входа',
    async (path, title) => {
      const user = userEvent.setup()

      renderLoginForm([createUser()], path)

      await user.type(
        screen.getByLabelText('Email'),
        'anna@example.com',
      )
      await user.type(
        screen.getByLabelText('Пароль'),
        'password123',
      )
      await user.click(
        screen.getByRole('button', { name: 'Войти' }),
      )

      expect(
        await screen.findByRole('heading', { name: title }),
      ).toBeInTheDocument()

      expect(screen.getByTestId('current-url').textContent).toBe(path)
    }
  )

  it('передаёт запомненный URL на страницу регистрации', async () => {
    const user = userEvent.setup()

    renderLoginForm([createUser()], '/skill/skill_1')

    await user.click(
      screen.getByRole('link', {
        name: 'Зарегистрироваться',
      }),
    )

    expect(
      await screen.findByRole('heading', {
        name: 'Регистрация',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByTestId('location-state'),
    ).toHaveTextContent(
      JSON.stringify({ from: '/skill/skill_1' }),
    )
  })

  it('после успешного входа кнопка назад не возвращает на страницу входа', async () => {
    const user = userEvent.setup()

    renderLoginForm([createUser()], ROUTES.FAVORITES)

    await user.type(
      screen.getByLabelText('Email'),
      'anna@example.com',
    )
    await user.type(
      screen.getByLabelText('Пароль'),
      'password123',
    )
    await user.click(
      screen.getByRole('button', { name: 'Войти' }),
    )

    expect(
      await screen.findByRole('heading', {
        name: 'Избранное',
      }),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Назад' }),
    )

    expect(
      screen.getByRole('heading', { name: 'О проекте' }),
    ).toBeInTheDocument()

    expect(
      screen.queryByLabelText('Email'),
    ).not.toBeInTheDocument()
  })
})
