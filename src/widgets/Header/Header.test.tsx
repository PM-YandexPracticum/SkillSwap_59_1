import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { filtersReducer } from '@/features/filters'
import { authReducer, selectAuthUser } from '@/features/auth'
import { clearAuthUser, getAuthUser, saveAuthUser } from '@/features/auth/model/authUtils'
import { useAppSelector } from '@/store/hooks'
import { LOCAL_STORAGE_KEYS, ROUTES } from '@/shared/lib/constants'
import { Header } from './Header'
import avatarPlaceholder from '@/shared/assets/icons/avatar-placeholder.svg'
import { usersReducer } from '@/entities/user'
import { notificationsReducer } from '@/features/notifications'

const mockUser = {
  name: 'Олег',
  avatarUrl: '/images/avatars/user_1.jpg',
}

// тестовый стор с категориями для проверки выпадающего меню AllSkillsList
const createTestStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      filters: filtersReducer,
      users: usersReducer,
      notifications: notificationsReducer,
      categories: () => ({
        items: [
          {
            id: '1',
            name: 'Бизнес и карьера',
            color: '#EEE7F7',
            icon: 'briefcase',
            subcategories: [{ id: '1-1', name: 'Управление командой' }],
          },
        ],
        loading: false,
        error: null,
      }),
    },
  })

const renderHeaderWithStore = (user?: { name: string; avatarUrl?: string | null } | null) => {
  const store = createTestStore()

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Header user={user} />
      </MemoryRouter>
    </Provider>,
  )
}

function ConnectedHeader() {
  const authUser = useAppSelector(selectAuthUser)

  return <Header user={authUser ? { name: authUser.name, avatarUrl: mockUser.avatarUrl } : null} />
}

describe('Проверка работы Header', () => {
  beforeEach(() => {
    clearAuthUser()
    localStorage.removeItem(LOCAL_STORAGE_KEYS.THEME)
    document.documentElement.removeAttribute('data-theme')
  })

  afterEach(() => {
    clearAuthUser()
    localStorage.removeItem(LOCAL_STORAGE_KEYS.THEME)
    document.documentElement.removeAttribute('data-theme')
  })

  it('Показывает кнопки входа и регистрации гостю', () => {
    const store = createTestStore()
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </Provider>,
    )

    expect(screen.getByRole('button', { name: 'Войти' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Зарегистрироваться' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Включить темную тему' })).toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Избранное' })).not.toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Уведомления' })).not.toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Меню пользователя' })).not.toBeInTheDocument()
  })

  it('Показывает имя, аватар, кнопку избранное и уведомления авторизованному пользователю', () => {
    saveAuthUser({
      id: 'user_1',
      name: mockUser.name,
      email: 'oleg@example.com',
    })

    const store = createTestStore()
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Header user={mockUser} />
        </MemoryRouter>
      </Provider>,
    )

    expect(screen.getByText(mockUser.name)).toBeInTheDocument()

    expect(
      screen.getByRole('img', {
        name: `Аватар пользователя ${mockUser.name}`,
      }),
    ).toHaveAttribute('src', mockUser.avatarUrl)

    expect(screen.getByRole('button', { name: 'Включить темную тему' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Уведомления' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Избранное' })).toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Войти' })).not.toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Зарегистрироваться' })).not.toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Меню пользователя' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  it('Открывает меню профиля авторизованного пользователя', async () => {
    const user = userEvent.setup()
    renderHeaderWithStore(mockUser)

    const trigger = screen.getByRole('button', {
      name: 'Меню пользователя',
    })

    await user.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')

    expect(screen.getByRole('link', { name: 'Личный кабинет' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Выйти из аккаунта' })).toBeInTheDocument()
  })

  it('Показывает заглушку пользователю без аватара', () => {
    renderHeaderWithStore({ name: mockUser.name })

    const trigger = screen.getByRole('button', {
      name: 'Меню пользователя',
    })

    expect(within(trigger).getByText(mockUser.name)).toBeInTheDocument()

    expect(within(trigger).getByAltText('')).toHaveAttribute('src', avatarPlaceholder)
  })

  it('Переходит в личный кабинет через меню профиля', async () => {
    const user = userEvent.setup()
    const store = createTestStore()

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[ROUTES.HOME]}>
          <Routes>
            <Route path={ROUTES.HOME} element={<Header user={mockUser} />} />
            <Route path={ROUTES.PROFILE} element={<h1>Личный кабинет пользователя</h1>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    )

    await user.click(screen.getByRole('button', { name: 'Меню пользователя' }))

    await user.click(screen.getByRole('link', { name: 'Личный кабинет' }))

    expect(screen.getByRole('heading', { name: 'Личный кабинет пользователя' })).toBeInTheDocument()
  })

  it('Выходит из аккаунта, возвращает в каталог и показывает гостевой хедер', async () => {
    const user = userEvent.setup()

    saveAuthUser({
      id: 'user_1',
      name: mockUser.name,
      email: 'oleg@example.com',
    })

    const store = createTestStore()

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[ROUTES.PROFILE]}>
          <ConnectedHeader />

          <Routes>
            <Route path={ROUTES.PROFILE} element={<h1>Страница профиля</h1>} />
            <Route path={ROUTES.HOME} element={<h1>Каталог навыков</h1>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    )

    expect(selectAuthUser(store.getState())).not.toBeNull()

    await user.click(screen.getByRole('button', { name: 'Меню пользователя' }))

    await user.click(screen.getByRole('button', { name: 'Выйти из аккаунта' }))

    expect(selectAuthUser(store.getState())).toBeNull()
    expect(getAuthUser()).toBeNull()

    expect(screen.getByRole('heading', { name: 'Каталог навыков' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Войти' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Зарегистрироваться' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Включить темную тему' })).toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Меню пользователя' })).not.toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Уведомления' })).not.toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Избранное' })).not.toBeInTheDocument()
  })

  it('Переходит на страницу избранного при клике на сердечко', async () => {
    const user = userEvent.setup()
    const store = createTestStore()

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[ROUTES.HOME]}>
          <Routes>
            <Route path={ROUTES.HOME} element={<Header user={mockUser} />} />

            <Route path={ROUTES.FAVORITES} element={<h1>Страница избранного</h1>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    )

    await user.click(screen.getByRole('button', { name: 'Избранное' }))

    expect(screen.getByRole('heading', { name: 'Страница избранного' })).toBeInTheDocument()
  })

  it('Переходит на страницу «О проекте» при клике на кнопку', async () => {
    const user = userEvent.setup()
    const store = createTestStore()

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[ROUTES.HOME]}>
          <Routes>
            <Route path={ROUTES.HOME} element={<Header />} />
            <Route path={ROUTES.ABOUT} element={<h1>О проекте</h1>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    )

    await user.click(screen.getByRole('button', { name: 'О проекте' }))

    expect(screen.getByRole('heading', { name: 'О проекте' })).toBeInTheDocument()
  })

  it('Открывает и закрывает выпадающее меню «Все навыки» по клику и меняет aria-expanded', async () => {
    const user = userEvent.setup()
    renderHeaderWithStore()

    const trigger = screen.getByRole('button', { name: 'Все навыки' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Бизнес и карьера')).not.toBeInTheDocument()

    // Первый клик открывает выпадашку
    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Бизнес и карьера')).toBeInTheDocument()

    // Повторный клик закрывает выпадашку
    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Бизнес и карьера')).not.toBeInTheDocument()
  })

  it('Закрывает выпадающее меню «Все навыки» по клавише Escape', async () => {
    const user = userEvent.setup()
    renderHeaderWithStore()

    const trigger = screen.getByRole('button', { name: 'Все навыки' })
    await user.click(trigger)
    expect(screen.getByText('Бизнес и карьера')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Бизнес и карьера')).not.toBeInTheDocument()
  })

  it('Закрывает выпадающее меню «Все навыки» при клике мимо панели', async () => {
    const user = userEvent.setup()
    renderHeaderWithStore()

    const trigger = screen.getByRole('button', { name: 'Все навыки' })
    await user.click(trigger)
    expect(screen.getByText('Бизнес и карьера')).toBeInTheDocument()

    // Кликаем мимо меню (в поле поиска)
    await user.click(screen.getByRole('searchbox'))
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Бизнес и карьера')).not.toBeInTheDocument()
  })

  it('Не закрывает выпадающее меню «Все навыки» при клике внутри панели', async () => {
    const user = userEvent.setup()
    renderHeaderWithStore()

    const trigger = screen.getByRole('button', { name: 'Все навыки' })
    await user.click(trigger)
    await user.click(screen.getByText('Бизнес и карьера'))

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Бизнес и карьера')).toBeInTheDocument()
  })

  it('Открывает выпадающее меню «Все навыки» для авторизованного пользователя', async () => {
    const user = userEvent.setup()
    renderHeaderWithStore(mockUser)

    const trigger = screen.getByRole('button', { name: 'Все навыки' })
    await user.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Бизнес и карьера')).toBeInTheDocument()
  })

  it('обновляет searchQuery в Redux после ввода с задержкой', async () => {
    const user = userEvent.setup()
    const store = createTestStore()

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </Provider>,
    )

    const searchInput = screen.getByRole('searchbox')
    await user.type(searchInput, 'дизайн')

    await waitFor(() => {
      const state = store.getState() as { filters: { searchQuery: string } }
      expect(state.filters.searchQuery).toBe('дизайн')
    })
  })
})
