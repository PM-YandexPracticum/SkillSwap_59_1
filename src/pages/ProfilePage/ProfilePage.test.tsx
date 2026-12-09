import { configureStore } from '@reduxjs/toolkit'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MainLayout } from '@/app/layouts/MainLayout'
import { citiesReducer, loadCities } from '@/entities/city'
import { categoriesReducer, skillsReducer } from '@/entities/skill'
import { loadUsers, usersReducer } from '@/entities/user'
import { authReducer, login, logout } from '@/features/auth'
import { LoginForm } from '@/features/auth/ui/LoginForm'
import { favoritesReducer } from '@/features/favorites'
import { filtersReducer } from '@/features/filters'
import { notificationsReducer } from '@/features/notifications'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import type { User } from '@/shared/types'
import ProfilePage from './index'

vi.mock('@/api/users', () => ({ fetchUsers: vi.fn().mockResolvedValue([]) }))

const registered: User = {
  id: 'registered', name: 'Мария', email: 'old@example.com', password: 'password123',
  birthDate: '1995-10-28', gender: 'женский', cityId: 'city-1', about: '',
  avatarUrl: null, wantsToLearn: [], likesCount: 0, createdAt: '2026-01-01',
}

function createStore() {
  return configureStore({
    reducer: {
      users: usersReducer, cities: citiesReducer, categories: categoriesReducer,
      skills: skillsReducer, auth: authReducer, favorites: favoritesReducer,
      filters: filtersReducer, notifications: notificationsReducer,
    },
  })
}

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS, JSON.stringify([registered]))
})

afterEach(() => {
  localStorage.clear()
})

describe('сохранение профиля', () => {
  it('обновляет шапку, восстанавливает данные и позволяет войти с новой почтой', async () => {
    const user = userEvent.setup()
    const store = createStore()
    await store.dispatch(loadUsers())
    store.dispatch(loadCities.fulfilled([{ id: 'city-1', name: 'Москва' }], 'test', undefined))
    store.dispatch(login({ id: registered.id, name: registered.name, email: registered.email }))

    const view = render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/profile']}>
          <Routes><Route element={<MainLayout />}><Route path="/profile" element={<ProfilePage />} /></Route></Routes>
        </MemoryRouter>
      </Provider>,
    )

    await user.click(screen.getByRole('button', { name: 'Редактировать: Имя' }))
    await user.clear(screen.getByLabelText('Имя'))
    await user.type(screen.getByLabelText('Имя'), 'Анна')
    await user.click(screen.getByRole('button', { name: 'Редактировать: Почта' }))
    await user.clear(screen.getByLabelText('Почта'))
    await user.type(screen.getByLabelText('Почта'), 'new@example.com')
    const fileInput = view.container.querySelector<HTMLInputElement>('input[type="file"]')
    if (!fileInput) throw new Error('Поле загрузки аватара не найдено')
    await user.upload(fileInput, new File(['avatar'], 'avatar.png', { type: 'image/png' }))
    await waitFor(() => expect(screen.getByAltText('Аватар пользователя').getAttribute('src')).toMatch(/^data:image\/png;base64,/))
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))
    const header = screen.getByRole('button', { name: 'Меню пользователя' })
    await waitFor(() => expect(within(header).getByText('Анна')).toBeInTheDocument())
    expect(within(header).getByAltText('Аватар пользователя Анна').getAttribute('src')).toMatch(/^data:image\/png;base64,/)

    view.unmount()
    const reloaded = createStore()
    await reloaded.dispatch(loadUsers())
    expect(reloaded.getState().users.items[0]).toMatchObject({ name: 'Анна', email: 'new@example.com', password: 'password123' })
    expect(reloaded.getState().users.items[0].avatarUrl).toMatch(/^data:image\/png;base64,/)
    reloaded.dispatch(logout())

    render(
      <Provider store={reloaded}>
        <MemoryRouter initialEntries={['/login']}>
          <Routes><Route path="/login" element={<LoginForm />} /><Route path="/" element={<p>Вход выполнен</p>} /></Routes>
        </MemoryRouter>
      </Provider>,
    )
    await user.type(screen.getByLabelText('Email'), 'new@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Войти' }))
    expect(await screen.findByText('Вход выполнен')).toBeInTheDocument()
    expect(reloaded.getState().auth.user?.id).toBe(registered.id)
  })
})
