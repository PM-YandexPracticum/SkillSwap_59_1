import { configureStore } from '@reduxjs/toolkit'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchUsers } from '@/api/users'
import type { User } from '@/shared/types'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import {
  loadUsers,
  selectUserById,
  selectUsers,
  selectUsersError,
  selectUsersStatus,
  usersReducer,
  registerUser,
  updateUser,
  type RegisterUserData,
} from './usersSlice'

vi.mock('@/api/users')

const mockedFetchUsers = vi.mocked(fetchUsers)

const users: User[] = [
  {
    id: 'user_1',
    name: 'Анна',
    email: 'anna@example.com',
    password: 'password123',
    birthDate: '1995-04-12',
    gender: 'женский',
    cityId: 'city_1',
    about: 'Учу английский и делюсь дизайном.',
    avatarUrl: '/images/avatars/user_1.jpg',
    wantsToLearn: ['subcategory_english'],
    likesCount: 3,
    createdAt: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 'user_2',
    name: 'Иван',
    email: 'ivan@example.com',
    password: 'password123',
    birthDate: '1988-11-03',
    gender: 'мужской',
    cityId: 'city_2',
    avatarUrl: null,
    wantsToLearn: ['subcategory_guitar'],
    likesCount: 0,
    createdAt: '2026-02-01T09:30:00.000Z',
  },
]

function createTestStore() {
  return configureStore({ reducer: { users: usersReducer } })
}

function createDeferred<T>() {
  let resolve: (value: T) => void = () => {}
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

describe('usersSlice', () => {
  beforeEach(() => {
    mockedFetchUsers.mockReset()
    localStorage.clear()
  })

  it('создаёт начальное состояние', () => {
    const store = createTestStore()
    const state = store.getState()

    expect(state.users).toEqual({ items: [], status: 'idle', error: null })
    expect(selectUsers(state)).toEqual([])
    expect(selectUsersStatus(state)).toBe('idle')
  })

  it('переходит в loading, пока запрос выполняется', async () => {
    const deferred = createDeferred<User[]>()
    mockedFetchUsers.mockReturnValue(deferred.promise)

    const store = createTestStore()
    const request = store.dispatch(loadUsers())

    expect(selectUsersStatus(store.getState())).toBe('loading')
    expect(selectUsersError(store.getState())).toBeNull()

    deferred.resolve(users)
    await request
  })

  it('сохраняет список и статус succeeded после успешной загрузки', async () => {
    mockedFetchUsers.mockResolvedValue(users)

    const store = createTestStore()
    await store.dispatch(loadUsers())
    const state = store.getState()

    expect(selectUsers(state)).toEqual(users)
    expect(selectUsersStatus(state)).toBe('succeeded')
    expect(selectUsersError(state)).toBeNull()
  })

  it('сохраняет ошибку и статус failed, если запрос упал', async () => {
    mockedFetchUsers.mockRejectedValue(new Error('Network error'))

    const store = createTestStore()
    await store.dispatch(loadUsers())
    const state = store.getState()

    expect(selectUsersStatus(state)).toBe('failed')
    expect(selectUsers(state)).toEqual([])
    expect(selectUsersError(state)).toBe('Network error')
  })

  it('подставляет понятный текст для неизвестной ошибки', async () => {
    mockedFetchUsers.mockRejectedValue('unexpected')

    const store = createTestStore()
    await store.dispatch(loadUsers())
    const state = store.getState()

    expect(selectUsersStatus(state)).toBe('failed')
    expect(selectUsersError(state)).toBe('Не удалось загрузить пользователей')
  })

  it('находит пользователя по id и возвращает undefined для неизвестного id', async () => {
    mockedFetchUsers.mockResolvedValue(users)

    const store = createTestStore()
    await store.dispatch(loadUsers())
    const state = store.getState()

    expect(selectUserById(state, 'user_2')).toEqual(users[1])
    expect(selectUserById(state, 'user_404')).toBeUndefined()
  })

  it('регистрирует пользователя, сохраняет в localStorage и обновляет стейт', async () => {
    mockedFetchUsers.mockResolvedValue(users)
    const store = createTestStore()
    await store.dispatch(loadUsers())

    const newUserPayload: RegisterUserData = {
      name: 'Новый пользователь',
      email: 'new@example.com',
      password: 'password123',
      birthDate: '2000-01-01',
      gender: 'мужской',
      cityId: 'city_1',
      about: 'Привет',
      avatarUrl: null,
      wantsToLearn: [],
    }

    const createdUser = await store.dispatch(registerUser(newUserPayload)).unwrap()

    const state = store.getState()

    expect(selectUsers(state)).toHaveLength(3)
    expect(selectUsersStatus(state)).toBe('succeeded')

    const storedUsers = JSON.parse(
      localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS) || '[]',
    )
    expect(storedUsers).toHaveLength(1)
    expect(createdUser.id).toBe(storedUsers[0].id)
    expect(selectUserById(state, createdUser.id)).toEqual(createdUser)
  })

  it('сохраняет likesCount: 0 без лишнего поля likes', async () => {
    const store = createTestStore()

    const newUserPayload: RegisterUserData = {
      name: 'Новый пользователь',
      email: 'new@example.com',
      password: 'password123',
      birthDate: '2000-01-01',
      gender: 'мужской',
      cityId: 'city_1',
      about: 'Привет',
      avatarUrl: null,
      wantsToLearn: [],
    }

    await store.dispatch(registerUser(newUserPayload))

    const storedUsers = JSON.parse(
      localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS) || '[]',
    )

    expect(storedUsers[0].likesCount).toBe(0)
    expect(storedUsers[0]).not.toHaveProperty('likes')
  })

  it('загружает моки вместе с зарегистрированными пользователями из localStorage', async () => {
    const registeredUser = { ...users[0], id: 'user_registered' }
    localStorage.setItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS, JSON.stringify([registeredUser]))

    mockedFetchUsers.mockResolvedValue(users)
    const store = createTestStore()
    await store.dispatch(loadUsers())
    const state = store.getState()

    expect(selectUsers(state)).toHaveLength(3)
    expect(selectUsers(state)).toContainEqual(registeredUser)
  })

  it('сохраняет зарегистрированного пользователя и восстанавливает изменения при загрузке', async () => {
    const registered = { ...users[0], id: 'registered', email: 'registered@example.com' }
    localStorage.setItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS, JSON.stringify([registered]))
    mockedFetchUsers.mockResolvedValue(users)
    const store = createTestStore()
    await store.dispatch(loadUsers())
    const changes = { ...registered, name: 'Новое имя', email: 'new@example.com', avatarUrl: 'data:image/png;base64,abc' }

    await store.dispatch(updateUser({ id: registered.id, changes })).unwrap()
    expect(selectUserById(store.getState(), registered.id)).toMatchObject(changes)
    const stored = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS) || '[]')
    expect(stored[0]).toMatchObject({ ...changes, password: registered.password })
    const reloaded = createTestStore()
    await reloaded.dispatch(loadUsers())
    expect(selectUserById(reloaded.getState(), registered.id)).toMatchObject(changes)
  })

  it('обновляет мокового пользователя только в сторе', async () => {
    mockedFetchUsers.mockResolvedValue(users)
    const store = createTestStore()
    await store.dispatch(loadUsers())
    await store.dispatch(updateUser({ id: users[0].id, changes: { ...users[0], name: 'Новое имя' } })).unwrap()
    expect(selectUserById(store.getState(), users[0].id)?.name).toBe('Новое имя')
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS)).toBeNull()
  })

  it('не сохраняет занятую почту другого пользователя', async () => {
    mockedFetchUsers.mockResolvedValue(users)
    const store = createTestStore()
    await store.dispatch(loadUsers())
    await expect(store.dispatch(updateUser({ id: users[0].id, changes: { ...users[0], email: ' IVAN@example.com ' } })).unwrap())
      .rejects.toBe('Email уже используется')
    expect(selectUserById(store.getState(), users[0].id)).toEqual(users[0])
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS)).toBeNull()
  })

  it('не изменяет данные в сторе при ошибке записи', async () => {
    const registered = { ...users[0], id: 'registered' }
    localStorage.setItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS, JSON.stringify([registered]))
    mockedFetchUsers.mockResolvedValue([])
    const store = createTestStore()
    await store.dispatch(loadUsers())
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage full') })
    try {
      await expect(store.dispatch(updateUser({ id: registered.id, changes: { ...registered, name: 'Новое имя' } })).unwrap())
        .rejects.toBe('Не удалось сохранить изменения. Попробуйте ещё раз')
      expect(selectUserById(store.getState(), registered.id)).toEqual(registered)
    } finally {
      spy.mockRestore()
    }
  })
})
