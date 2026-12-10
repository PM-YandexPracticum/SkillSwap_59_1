import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import { citiesReducer, loadCities } from '@/entities/city'
import {
  categoriesReducer,
  skillsReducer,
  loadCategories,
  loadSkills,
} from '@/entities/skill'
import type { Skill } from '@/entities/skill'
import { usersReducer, loadUsers } from '@/entities/user'
import { authReducer, login, logout } from '@/features/auth'
import { favoritesReducer } from '@/features/favorites'
import { notificationsReducer, proposeExchange } from '@/features/notifications'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import type { User } from '@/entities/user'
import {
  filtersReducer,
  setSearchQuery,
  setGender,
} from '@/features/filters'
import { attachFavoritesPersistence, loadFavoritesFromStorage } from '@/store'

import CatalogPage from './index'

let intersectionCallback: IntersectionObserverCallback

const observeMock = vi.fn()
const disconnectMock = vi.fn()

function mockIntersectionObserver() {
  class MockIntersectionObserver {
    constructor(callback: IntersectionObserverCallback) {
      intersectionCallback = callback
    }

    observe = observeMock
    disconnect = disconnectMock
  }

  vi.stubGlobal(
    'IntersectionObserver',
    MockIntersectionObserver,
  )
}

function setup() {
  mockIntersectionObserver()

  const store = configureStore({
    reducer: {
      users: usersReducer,
      skills: skillsReducer,
      cities: citiesReducer,
      categories: categoriesReducer,
      filters: filtersReducer,
      auth: authReducer,
      favorites: favoritesReducer,
      notifications: notificationsReducer,
    },
    preloadedState: {
      favorites: {
        favoritesIds: loadFavoritesFromStorage(),
      },
    },
  })

  attachFavoritesPersistence(store)

  const users: User[] = Array.from(
    { length: 14 },
    (_, index) => ({
      id: `user_${index}`,
      name: `Пользователь ${index}`,
      email: `user${index}@example.com`,
      password: 'password',
      birthDate: '1996-06-15',
      gender: 'мужской',
      cityId: 'city_1',
      avatarUrl: null,
      wantsToLearn: [],
      likesCount: index,
      createdAt: '2026-01-01',
    }),
  )

  const skills: Skill[] = users.map((user, index) => ({
    id: `skill_${index}`,
    title: 'Фотография',
    description: 'Обучение фотографии',
    type: 'teach',
    categoryId: 'category_1',
    subcategoryId: 'subcategory_1',
    tags: [],
    images: [],
    authorId: user.id,
    createdAt: '2026-01-01',
  }))

  store.dispatch(
    loadUsers.fulfilled(users, 'test-request', undefined),
  )

  store.dispatch(
    loadSkills.fulfilled(skills, 'test-request', undefined),
  )

  store.dispatch(
    loadCities.fulfilled(
      [{ id: 'city_1', name: 'Москва' }],
      'test-request',
      undefined,
    ),
  )

  store.dispatch(
    loadCategories.fulfilled(
      [
        {
          id: 'category_1',
          name: 'Творчество',
          color: '#F7E7F2',
          icon: 'palette',
          subcategories: [
            {
              id: 'subcategory_1',
              name: 'Фотография',
            },
          ],
        },
      ],
      'test-request',
      undefined,
    ),
  )

  render(
    <Provider store={store}>
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/login" element={<p>Страница входа</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )

  return { store }
}

function getSection(title: string) {
  const section = screen
    .getByRole('heading', { name: title, level: 2 })
    .closest('section')

  if (!section) {
    throw new Error(`Секция "${title}" не найдена`)
  }

  return within(section)
}

function triggerIntersection() {
  act(() => {
    intersectionCallback(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    )
  })
}

function advanceTimers(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

beforeEach(() => {
  localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH_USER)
  localStorage.removeItem(LOCAL_STORAGE_KEYS.FAVORITES)
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.clearAllMocks()
  localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH_USER)
  localStorage.removeItem(LOCAL_STORAGE_KEYS.FAVORITES)
})

describe('Избранное в каталоге', () => {
  const firstUser = { id: 'viewer_1', name: 'Первый', email: 'first@example.com' }
  const secondUser = { id: 'viewer_2', name: 'Второй', email: 'second@example.com' }

  function cardIn(section: ReturnType<typeof getSection>, name: string) {
    const card = section.getByRole('heading', { name }).closest('article')
    if (!card) throw new Error('Карточка не найдена')
    return within(card)
  }

  it('добавляет и убирает лайк, меняет число и синхронизирует копии карточки', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    const { store } = setup()
    act(() => { store.dispatch(login(firstUser)) })

    const newestCard = cardIn(getSection('Новое'), 'Пользователь 0')
    const recommendedCard = cardIn(getSection('Рекомендуем'), 'Пользователь 0')
    const button = newestCard.getByRole('button', { name: 'Нравится' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(button.parentElement).toHaveTextContent('0')

    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button.parentElement).toHaveTextContent('1')
    expect(recommendedCard.getByRole('button', { name: 'Нравится' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(button.parentElement).toHaveTextContent('0')
    expect(store.getState().favorites.favoritesIds.viewer_1).toEqual([])
  })

  it('перенаправляет гостя на вход без добавления в избранное', () => {
    const { store } = setup()
    const card = cardIn(getSection('Популярное'), 'Пользователь 13')
    fireEvent.click(card.getByRole('button', { name: 'Нравится' }))

    expect(screen.getByText('Страница входа')).toBeInTheDocument()
    expect(store.getState().favorites.favoritesIds).toEqual({})
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.FAVORITES)).toBeNull()
  })

  it('сохраняет избранное после перезагрузки и разделяет его между пользователями', () => {
    const { store } = setup()
    act(() => { store.dispatch(login(firstUser)) })
    fireEvent.click(cardIn(getSection('Популярное'), 'Пользователь 13').getByRole('button', { name: 'Нравится' }))

    act(() => {
      store.dispatch(logout())
      store.dispatch(login(secondUser))
    })
    let like = cardIn(getSection('Популярное'), 'Пользователь 13').getByRole('button', { name: 'Нравится' })
    expect(like).toHaveAttribute('aria-pressed', 'false')
    expect(like.parentElement).toHaveTextContent('13')
    fireEvent.click(like)

    cleanup()
    const reloaded = setup()
    like = cardIn(getSection('Популярное'), 'Пользователь 13').getByRole('button', { name: 'Нравится' })
    expect(like).toHaveAttribute('aria-pressed', 'true')
    expect(like.parentElement).toHaveTextContent('14')
    act(() => { reloaded.store.dispatch(login(firstUser)) })
    expect(like).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(like)
    act(() => { reloaded.store.dispatch(login(secondUser)) })
    expect(like).toHaveAttribute('aria-pressed', 'true')
    expect(reloaded.store.getState().favorites.favoritesIds).toEqual({ viewer_1: [], viewer_2: ['user_13'] })
  })

  it.each(['поиск', 'фильтр'])('лайк работает в результатах: %s', (mode) => {
    const { store } = setup()
    act(() => {
      store.dispatch(login(firstUser))
      if (mode === 'поиск') store.dispatch(setSearchQuery('Фотография'))
      else store.dispatch(setGender('мужской'))
    })
    const card = cardIn(getSection('Подходящие предложения: 14'), 'Пользователь 0')
    const like = card.getByRole('button', { name: 'Нравится' })
    fireEvent.click(like)
    expect(like).toHaveAttribute('aria-pressed', 'true')
    expect(like.parentElement).toHaveTextContent('1')
  })

  it('показывает статус предложенного обмена в каталоге и поиске', async () => {
    const { store } = setup()

    act(() => {
      store.dispatch(login(firstUser))
    })

    await act(async () => {
      await store.dispatch(
        proposeExchange({
          fromUserId: 'viewer_1',
          recipientId: 'user_13',
          skillId: 'skill_13',
          skillTitle: 'Фотография',
        }),
      )
    })

    const popularCard = cardIn(
      getSection('Популярное'),
      'Пользователь 13',
    )

    expect(
      popularCard.getByRole('button', { name: 'Обмен предложен' }),
    ).toBeDisabled()

    const otherCard = cardIn(
      getSection('Популярное'),
      'Пользователь 12',
    )

    expect(
      otherCard.getByRole('button', { name: 'Подробнее' }),
    ).toBeEnabled()

    act(() => {
      store.dispatch(setSearchQuery('Фотография'))
    })

    const filteredCard = cardIn(
      getSection('Подходящие предложения: 14'),
      'Пользователь 13',
    )

    expect(
      filteredCard.getByRole('button', { name: 'Обмен предложен' }),
    ).toBeDisabled()
  })
})

describe('Проверка работы догрузки карточек каталога', () => {
  it('Отображает первоначальное количество карточек', () => {
    setup()

    expect(
      getSection('Популярное').getAllByRole('article'),
    ).toHaveLength(3)

    expect(
      getSection('Новое').getAllByRole('article'),
    ).toHaveLength(3)

    expect(
      getSection('Рекомендуем').getAllByRole('article'),
    ).toHaveLength(6)
  })

  it('Догружает рекомендуемые карточки через 1 секунду и останавливается в конце', () => {
    vi.useFakeTimers()
    setup()

    const recommended = getSection('Рекомендуем')

    expect(recommended.getAllByRole('article')).toHaveLength(6)
    expect(observeMock).toHaveBeenCalled()

    triggerIntersection()

    advanceTimers(999)

    expect(recommended.getAllByRole('article')).toHaveLength(6)

    advanceTimers(1)

    expect(recommended.getAllByRole('article')).toHaveLength(12)

    advanceTimers(1000)

    expect(recommended.getAllByRole('article')).toHaveLength(14)

    advanceTimers(3000)

    expect(recommended.getAllByRole('article')).toHaveLength(14)
    expect(disconnectMock).toHaveBeenCalled()
  })

  it.each(['Популярное', 'Новое'])(
    'Догружает карточки по кнопке в секции "%s" и скрывает кнопку в конце',
    (title) => {
      setup()

      const section = getSection(title)

      expect(section.getAllByRole('article')).toHaveLength(3)

      fireEvent.click(
        section.getByRole('button', { name: 'Смотреть все' }),
      )

      expect(section.getAllByRole('article')).toHaveLength(9)

      fireEvent.click(
        section.getByRole('button', { name: 'Смотреть все' }),
      )

      expect(section.getAllByRole('article')).toHaveLength(14)

      expect(
        section.queryByRole('button', { name: 'Смотреть все' }),
      ).not.toBeInTheDocument()
    },
  )
  it('Догружает карточки в секциях независимо друг от друга', () => {
    setup()

    const popular = getSection('Популярное')

    fireEvent.click(
      popular.getByRole('button', { name: 'Смотреть все' }),
    )

    expect(popular.getAllByRole('article')).toHaveLength(9)

    expect(
      getSection('Новое').getAllByRole('article'),
    ).toHaveLength(3)

    expect(
      getSection('Рекомендуем').getAllByRole('article'),
    ).toHaveLength(6)
  })
  it('Показывает все результаты поиска без догрузки', () => {
    const { store } = setup()

    act(() => {
      store.dispatch(setSearchQuery('Фотография'))
    })

    expect(screen.getAllByRole('article')).toHaveLength(14)

    expect(
      screen.queryByRole('button', { name: 'Смотреть все' }),
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('heading', { name: 'Рекомендуем' }),
    ).not.toBeInTheDocument()
  })
  it('Показывает все результаты фильтрации без догрузки', () => {
    const { store } = setup()

    act(() => {
      store.dispatch(setGender('мужской'))
    })

    expect(screen.getAllByRole('article')).toHaveLength(14)

    expect(
      screen.queryByRole('button', { name: 'Смотреть все' }),
    ).not.toBeInTheDocument()
  })
})
