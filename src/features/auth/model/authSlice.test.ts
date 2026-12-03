import { configureStore } from '@reduxjs/toolkit'
import { beforeEach, describe, expect, it } from 'vitest'
import type { AuthUser } from '@/shared/types'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import { getAuthUser, saveAuthUser, clearAuthUser } from './authUtils'
import {
  authReducer,
  login,
  logout,
  selectAuthUser,
  selectIsAuthenticated,
} from './authSlice'

const user: Omit<AuthUser, 'token'> = {
  id: 'user_1',
  name: 'Анна',
  email: 'anna@example.com',
}

const authUser: AuthUser = {
  ...user,
  token: 'mock_token_user_1',
}

function createTestStore() {
  return configureStore({ reducer: { auth: authReducer } })
}

describe('authSlice', () => {
  beforeEach(() => {
    clearAuthUser()
  })

  it('хранит null, если пользователь не вошёл', () => {
    const store = createTestStore()

    expect(store.getState().auth).toEqual({ user: null })
  })

  it('загружает пользователя из localStorage', () => {
    saveAuthUser(user)

    const store = createTestStore()

    expect(store.getState().auth.user).toEqual(authUser)
  })

  it('сохраняет пользователя при входе', () => {
    const store = createTestStore()

    store.dispatch(login(user))

    expect(store.getState().auth.user).toEqual(authUser)
    expect(getAuthUser()).toEqual(authUser)
  })

  it('сохраняет в localStorage только id, name, email и токен', () => {
    const userWithExtraFields = {
      ...user,
      password: 'password123',
      avatarUrl: '/images/avatars/user_1.jpg',
    }

    saveAuthUser(userWithExtraFields)

    const stored = JSON.parse(
      localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_USER) ?? '{}',
    )

    expect(stored).toEqual(authUser)
    expect(stored).not.toHaveProperty('password')
  })

  it('удаляет пользователя при выходе', () => {
    const store = createTestStore()

    store.dispatch(login(user))
    store.dispatch(logout())

    expect(store.getState().auth.user).toBeNull()
    expect(getAuthUser()).toBeNull()
  })

  it('восстанавливает пользователя при создании нового стора', () => {
    const store = createTestStore()

    store.dispatch(login(user))

    const newStore = createTestStore()

    expect(newStore.getState().auth.user).toEqual(authUser)
  })

  it('возвращает текущего пользователя', () => {
    const store = createTestStore()

    expect(selectAuthUser(store.getState())).toBeNull()

    store.dispatch(login(user))

    expect(selectAuthUser(store.getState())).toEqual(authUser)

    store.dispatch(logout())

    expect(selectAuthUser(store.getState())).toBeNull()
  })

  it('проверяет, вошёл ли пользователь', () => {
    const store = createTestStore()

    expect(selectIsAuthenticated(store.getState())).toBe(false)

    store.dispatch(login(user))

    expect(selectIsAuthenticated(store.getState())).toBe(true)

    store.dispatch(logout())

    expect(selectIsAuthenticated(store.getState())).toBe(false)
  })
})
