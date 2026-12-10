import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { citiesReducer } from '@/entities/city'
import { categoriesReducer, skillsReducer } from '@/entities/skill'
import { usersReducer } from '@/entities/user'
import { authReducer } from '@/features/auth'
import { favoritesReducer } from '@/features/favorites'
import { notificationsReducer, proposeExchange } from '@/features/notifications'
import { filtersReducer, setCityIds, setSearchQuery } from '@/features/filters'
import { LOCAL_STORAGE_KEYS, ROUTES } from '@/shared/lib/constants'
import type { Skill, User } from '@/shared/types'
import { attachFavoritesPersistence } from '@/store'

import FavoritesPage from './index'

const makeUser = (id: string, name: string, likesCount = 0): User => ({
  id,
  name,
  email: `${id}@example.com`,
  password: '12345678',
  birthDate: '1995-05-20',
  gender: 'женский',
  cityId: 'city_1',
  avatarUrl: null,
  wantsToLearn: ['sub_2'],
  likesCount,
  createdAt: '2026-01-01T00:00:00.000Z',
})

const makeSkill = (authorId: string): Skill => ({
  id: `skill_${authorId}`,
  title: authorId === 'user_3' ? 'Пилатес' : 'Йога',
  description: '',
  type: 'teach',
  categoryId: 'cat_1',
  subcategoryId: 'sub_1',
  tags: [],
  images: [],
  authorId,
  createdAt: '2026-01-01T00:00:00.000Z',
})

const users: User[] = [
  makeUser('user_1', 'Анна'),
  {
    ...makeUser('user_2', 'Борис', 10),
    gender: 'мужской',
  },
  {
    ...makeUser('user_3', 'Вера'),
    cityId: 'city_2',
  },
  makeUser('user_4', 'Глеб'),
]

const loaded = { status: 'succeeded' as const, error: null }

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

function createTestStore(currentUserId: string, favoritesIds: Record<string, string[]>) {
  const store = configureStore({
    reducer: {
      users: usersReducer,
      skills: skillsReducer,
      cities: citiesReducer,
      categories: categoriesReducer,
      auth: authReducer,
      favorites: favoritesReducer,
      filters: filtersReducer,
      notifications: notificationsReducer,
    },
    preloadedState: {
      users: { items: users, ...loaded },
      skills: { items: users.map((user) => makeSkill(user.id)), ...loaded },
      cities: {
        items: [
          { id: 'city_1', name: 'Москва' },
          { id: 'city_2', name: 'Санкт-Петербург' },
        ],
        ...loaded,
      },
      categories: {
        items: [
          {
            id: 'cat_1',
            name: 'Здоровье',
            color: '#EEE7F7',
            icon: 'health',
            subcategories: [
              { id: 'sub_1', name: 'Йога' },
              { id: 'sub_2', name: 'Шахматы' },
            ],
          },
        ],
        ...loaded,
      },
      auth: {
        user: {
          id: currentUserId,
          name: 'Тест',
          email: 'test@example.com',
          token: 'test',
        },
      },
      favorites: { favoritesIds },
    },
  })

  attachFavoritesPersistence(store)

  return store
}

function renderPage(store: ReturnType<typeof createTestStore>) {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[ROUTES.FAVORITES]}>
        <Routes>
          <Route path={ROUTES.FAVORITES} element={<FavoritesPage />} />
          <Route path={ROUTES.HOME} element={<h1>Каталог</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('FavoritesPage', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('показывает заголовок и только избранных пользователей', () => {
    renderPage(createTestStore('user_1', { user_1: ['user_2', 'user_3'] }))

    expect(screen.getByRole('heading', { name: 'Избранное' })).toBeInTheDocument()
    expect(screen.getByText('Борис')).toBeInTheDocument()
    expect(screen.getByText('Вера')).toBeInTheDocument()
    expect(screen.queryByText('Глеб')).not.toBeInTheDocument()
  })

  it('показывает избранное только текущего пользователя', () => {
    renderPage(
      createTestStore('user_2', {
        user_1: ['user_2'],
        user_2: ['user_3'],
      }),
    )

    expect(screen.getByText('Вера')).toBeInTheDocument()
    expect(screen.queryByText('Анна')).not.toBeInTheDocument()
    expect(screen.queryByText('Борис')).not.toBeInTheDocument()
  })

  it('на всех карточках сердечко закрашено, число лайков больше на 1', () => {
    renderPage(createTestStore('user_1', { user_1: ['user_2', 'user_3'] }))

    screen.getAllByRole('button', { name: 'Нравится' }).forEach((button) => {
      expect(button).toHaveAttribute('aria-pressed', 'true')
    })

    // у Бориса в данных 10 лайков
    expect(screen.getByText('11')).toBeInTheDocument()
  })

  it('снятие лайка убирает карточку и обновляет избранное в localStorage', async () => {
    const user = userEvent.setup()
    const store = createTestStore('user_1', { user_1: ['user_2', 'user_3'] })
    renderPage(store)

    await user.click(screen.getAllByRole('button', { name: 'Нравится' })[0])

    expect(screen.queryByText('Борис')).not.toBeInTheDocument()
    expect(screen.getByText('Вера')).toBeInTheDocument()
    expect(store.getState().favorites.favoritesIds.user_1).toEqual(['user_3'])
    expect(
      JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.FAVORITES) ?? '{}'),
    ).toEqual({ user_1: ['user_3'] })
  })

  it('пустое избранное: текст и кнопка, которая ведёт в каталог', async () => {
    const user = userEvent.setup()
    renderPage(createTestStore('user_1', {}))

    expect(screen.getByText('В избранном пока никого нет')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Вернуться в каталог' }))

    expect(screen.getByRole('heading', { name: 'Каталог' })).toBeInTheDocument()
  })

  it('после снятия последнего лайка показывает пустое состояние', async () => {
    const user = userEvent.setup()
    renderPage(createTestStore('user_1', { user_1: ['user_2'] }))

    await user.click(screen.getByRole('button', { name: 'Нравится' }))

    expect(screen.getByText('В избранном пока никого нет')).toBeInTheDocument()
  })

  it('отбирает избранных пользователей по городу', async () => {
    const user = userEvent.setup()

    renderPage(
      createTestStore('user_1', {
        user_1: ['user_2', 'user_3'],
      }),
    )

    await user.click(
      screen.getByRole('checkbox', { name: 'Москва' }),
    )

    expect(screen.getByText('Борис')).toBeInTheDocument()
    expect(screen.queryByText('Вера')).not.toBeInTheDocument()
    expect(screen.queryByText('Анна')).not.toBeInTheDocument()
    expect(screen.queryByText('Глеб')).not.toBeInTheDocument()
  })

  it('отбирает избранных пользователей по полу', async () => {
    const user = userEvent.setup()

    renderPage(
      createTestStore('user_1', {
        user_1: ['user_2', 'user_3'],
      }),
    )

    await user.click(
      screen.getByRole('radio', { name: 'Женский' }),
    )

    expect(screen.getByText('Вера')).toBeInTheDocument()
    expect(screen.queryByText('Борис')).not.toBeInTheDocument()
  })

  it('отбирает избранных по поисковому запросу', () => {
    const store = createTestStore('user_1', {
      user_1: ['user_2', 'user_3'],
    })

    store.dispatch(setSearchQuery('Йога'))

    renderPage(store)

    expect(screen.getByText('Борис')).toBeInTheDocument()
    expect(screen.queryByText('Вера')).not.toBeInTheDocument()
    expect(screen.queryByText('Глеб')).not.toBeInTheDocument()
  })

  it('применяет ранее выбранные фильтры и отображает чипы', () => {
    const store = createTestStore('user_1', {
      user_1: ['user_2', 'user_3'],
    })

    store.dispatch(setCityIds(['city_2']))

    renderPage(store)

    expect(
      screen.getByRole('checkbox', { name: 'Санкт-Петербург' }),
    ).toBeChecked()

    expect(
      screen.getByRole('button', { name: 'Санкт-Петербург' }),
    ).toBeInTheDocument()

    expect(screen.getByText('Вера')).toBeInTheDocument()
    expect(screen.queryByText('Борис')).not.toBeInTheDocument()
  })

  it('удаление чипа возвращает скрытые карточки', async () => {
    const user = userEvent.setup()
    const store = createTestStore('user_1', {
      user_1: ['user_2', 'user_3'],
    })

    store.dispatch(setCityIds(['city_1']))

    renderPage(store)

    await user.click(
      screen.getByRole('button', { name: 'Москва' }),
    )

    expect(screen.getByText('Борис')).toBeInTheDocument()
    expect(screen.getByText('Вера')).toBeInTheDocument()

    expect(store.getState().filters.cityIds).toEqual([])

    expect(
      screen.getByRole('checkbox', { name: 'Москва' }),
    ).not.toBeChecked()
  })

  it('показывает сообщение, если никто не подошёл под фильтры', async () => {
    const user = userEvent.setup()

    renderPage(
      createTestStore('user_1', {
        user_1: ['user_2', 'user_3'],
      }),
    )

    await user.click(
      screen.getByRole('checkbox', { name: 'Москва' }),
    )

    await user.click(
      screen.getByRole('radio', { name: 'Женский' }),
    )

    expect(screen.getByText('Ничего не найдено')).toBeInTheDocument()

    expect(
      screen.queryByText('В избранном пока никого нет'),
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Вернуться в каталог' }),
    ).not.toBeInTheDocument()
  })

  it('сброс фильтров возвращает всех избранных пользователей', async () => {
    const user = userEvent.setup()
    const store = createTestStore('user_1', {
      user_1: ['user_2', 'user_3'],
    })

    store.dispatch(setCityIds(['city_1']))

    renderPage(store)

    expect(screen.queryByText('Вера')).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Сбросить' }),
    )

    expect(screen.getByText('Борис')).toBeInTheDocument()
    expect(screen.getByText('Вера')).toBeInTheDocument()
    expect(store.getState().filters.cityIds).toEqual([])
  })

  it('показывает кнопку Обмен предложен только для навыка с заявкой', async () => {
    const store = createTestStore('user_1', {
      user_1: ['user_2', 'user_3'],
    })

    await store.dispatch(
      proposeExchange({
        fromUserId: 'user_1',
        recipientId: 'user_2',
        skillId: 'skill_user_2',
        skillTitle: 'Йога',
      }),
    )

    renderPage(store)

    expect(
      screen.getByRole('button', { name: 'Обмен предложен' }),
    ).toBeDisabled()

    expect(
      screen.getByRole('button', { name: 'Подробнее' }),
    ).toBeEnabled()
  })
})
