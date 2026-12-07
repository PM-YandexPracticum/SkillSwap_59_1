import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import SkillPage from './SkillPage'
import { ROUTES } from '@/shared/lib/constants'
import { notificationsReducer } from '@/features/notifications'

import styles from './SkillPage.module.css'


vi.mock('@/shared/ui/Icon', () => ({
  Icon: () => <span data-testid="icon" />,
}))

vi.mock('@/shared/ui/CardSlider', () => ({
  CardSlider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

vi.mock('@/entities/notifications', () => ({
  selectIsExchangeProposed: () => false,
  proposeExchange: Object.assign(
    vi.fn((args) => ({ type: 'notifications/proposeExchange', payload: args })),
    {
      fulfilled: { match: () => false },
      rejected: { match: () => false },
    },
  ),
}))

vi.mock('@/entities/skill', () => ({
  selectSkills: () => [],
  selectSkillsStatus: () => 'succeeded',
  selectCategories: () => [
    {
      id: 'cat_1',
      name: 'Категория',
      color: '#fff',
      subcategories: [{ id: 'sub_1', name: 'Подкатегория' }],
    },
  ],
  selectCategoriesStatus: () => 'succeeded',
  selectSkillById: () => ({
    id: 'skill_1',
    title: 'Тестовый навык',
    description: 'Описание',
    authorId: 'author_1',
    categoryId: 'cat_1',
    subcategoryId: 'sub_1',
    images: [],
  }),
  SkillCard: ({ mainActions, additionalActions }: {mainActions: React.ReactNode, additionalActions: React.ReactNode }) => (
    <div>{mainActions}{additionalActions}</div>
  ),
}))

vi.mock('@/entities/user', () => ({
  selectUsers: () => [],
  selectUsersStatus: () => 'succeeded',
  selectUserById: () => ({
    id: 'author_1',
    name: 'Автор',
    cityId: 'city_1',
    birthDate: '1990-01-01',
    wantsToLearn: [],
  }),
  UserCard: () => <div data-testid="user-card" />,
}))

vi.mock('@/entities/city', () => ({
  selectCities: () => [{ id: 'city_1', name: 'Москва' }],
  selectCitiesStatus: () => 'succeeded',
}))

const mockSelectAuthUser = vi.fn()
vi.mock('@/features/auth', () => ({
  selectAuthUser: () => mockSelectAuthUser(),
}))

let mockIsFavoriteResult = false
vi.mock('@/shared/hooks/useIsFavorite', () => ({
  useIsFavorite: () => (_userId: string | null, _authorId: string) => mockIsFavoriteResult,
}))

vi.mock('@/features/favorites', () => ({
  toggleLike: (payload: { currentUserId: string; userId: string }) => ({
    type: 'favorites/toggleLike',
    payload,
  }),
}))

function createTestStore() {
  return configureStore({
    reducer: {
      favorites: (state = { favoritesIds: {} }) => state,
      notifications: notificationsReducer,
    },
  })
}

describe('SkillPage - Лайки', () => {
  beforeEach(() => {
    mockSelectAuthUser.mockReset()
    mockIsFavoriteResult = false
  })

  function renderSkillPage(user: { id: string; name: string } | null) {
    mockSelectAuthUser.mockReturnValue(user)
    const store = createTestStore()
    const dispatchSpy = vi.spyOn(store, 'dispatch')

    const renderResult = render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/skill/skill_1']}>
          <Routes>
            <Route path="/skill/:id" element={<SkillPage />} />
            <Route path={ROUTES.LOGIN} element={<h1>Страница входа</h1>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    )

    return { ...renderResult, dispatchSpy }
  }

  it('авторизованный юзер кликает на сердечко — лайк ставится', () => {
    const { dispatchSpy } = renderSkillPage({ id: 'user_1', name: 'Тест' })

    const likeBtn = screen.getByRole('button', { name: 'Лайк' })
    fireEvent.click(likeBtn)

    expect(dispatchSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'favorites/toggleLike',
        payload: { currentUserId: 'user_1', userId: 'author_1' },
      }),
    )
  })

  it('гость кликает на сердечко — редирект на логин', () => {
    renderSkillPage(null)

    const likeBtn = screen.getByRole('button', { name: 'Лайк' })
    fireEvent.click(likeBtn)

    expect(screen.getByRole('heading', { name: 'Страница входа' })).toBeInTheDocument()
  })

  it('гость кликает на кнопку предложения - уходит на вход', () => {
    renderSkillPage(null)

    const exchangeBtn = screen.getByRole('button', { name: 'Предложить обмен'})
    fireEvent.click(exchangeBtn)

    expect(screen.getByRole('heading', { name: 'Страница входа' })).toBeInTheDocument()
  })

  it('авторизованный юзер кликает на кнопку предложения - меняется кнопка', async () => {
    renderSkillPage({ id: 'user_1', name: 'Тест' })

    const exchangeBtn = screen.getByRole('button', { name: 'Предложить обмен'})
    fireEvent.click(exchangeBtn)

    expect(await screen.findByRole('button', { name: 'Обмен предложен' })).toBeDisabled()
  })

  it('у авторизованного юзера остутствует кнопка своего навыка', () => {
    renderSkillPage({ id: 'author_1', name: 'Тест' })
    expect(screen.queryByRole('button', { name: 'Предложить обмен' })).toHaveClass(styles.visuallyHidden)
  })

})
