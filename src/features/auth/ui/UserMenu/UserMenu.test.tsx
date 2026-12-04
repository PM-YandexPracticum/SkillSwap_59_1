import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { authReducer, selectAuthUser } from '@/features/auth'
import { ROUTES } from '@/shared/lib/constants'
import {
  clearAuthUser,
  getAuthUser,
  saveAuthUser,
} from '../../model/authUtils'

import { UserMenu } from './UserMenu'

function setup() {
  saveAuthUser({
    id: 'user_1',
    name: 'Анна',
    email: 'anna@example.com',
  })

  const store = configureStore({
    reducer: {
      auth: authReducer,
    },
  })

  const user = userEvent.setup()

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/test']}>
        <Routes>
          <Route
            path="/test"
            element={
              <>
                <button type="button">Вне меню</button>
                <UserMenu userName="Анна" />
              </>
            }
          />
          <Route
            path={ROUTES.PROFILE}
            element={<h1>Страница профиля</h1>}
          />
          <Route
            path={ROUTES.HOME}
            element={<h1>Главная страница</h1>}
          />
        </Routes>
      </MemoryRouter>
    </Provider>
  )

  return { user, store }
}

describe('UserMenu', () => {
  beforeEach(() => {
    clearAuthUser()
  })

  afterEach(() => {
    clearAuthUser()
  })

  it('открывает и закрывает меню по нажатию на аватар', async () => {
    const { user } = setup()
    const trigger = screen.getByRole('button', {
      name: 'Меню пользователя',
    })

    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(
      screen.queryByRole('navigation', {
        name: 'Навигация пользователя',
      })
    ).not.toBeInTheDocument()

    await user.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('link', { name: 'Личный кабинет' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Выйти из аккаунта',
      })
    ).toBeInTheDocument()

    await user.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('закрывает меню по Escape и возвращает фокус на аватар', async () => {
    const { user } = setup()
    const trigger = screen.getByRole('button', {
      name: 'Меню пользователя',
    })

    await user.click(trigger)
    await user.keyboard('{Escape}')

    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()
    expect(
      screen.queryByRole('link', { name: 'Личный кабинет' })
    ).not.toBeInTheDocument()
  })

  it('закрывает меню при клике вне компонента', async () => {
    const { user } = setup()

    await user.click(
      screen.getByRole('button', { name: 'Меню пользователя' })
    )

    await user.click(
      screen.getByRole('button', { name: 'Вне меню' })
    )

    expect(
      screen.queryByRole('navigation', {
        name: 'Навигация пользователя',
      })
    ).not.toBeInTheDocument()
  })

  it('переходит в личный кабинет', async () => {
    const { user } = setup()

    await user.click(
      screen.getByRole('button', { name: 'Меню пользователя' })
    )

    await user.click(
      screen.getByRole('link', { name: 'Личный кабинет' })
    )

    expect(
      screen.getByRole('heading', { name: 'Страница профиля' })
    ).toBeInTheDocument()
  })

  it('выходит из аккаунта и возвращает на главную', async () => {
    const { user, store } = setup()

    expect(selectAuthUser(store.getState())).not.toBeNull()

    await user.click(
      screen.getByRole('button', { name: 'Меню пользователя' })
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Выйти из аккаунта',
      })
    )

    expect(selectAuthUser(store.getState())).toBeNull()
    expect(getAuthUser()).toBeNull()

    expect(
      screen.getByRole('heading', { name: 'Главная страница' })
    ).toBeInTheDocument()
  })
})
