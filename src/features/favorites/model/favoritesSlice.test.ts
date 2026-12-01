import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import type { FavoritesState } from './favoritesSlice'
import favoritesReducer, {
  toggleLike,
  favoritesSelector,
  isUserFavoritesSelector,
} from './favoritesSlice'

const initialFavorites: FavoritesState = {
  favoritesIds: {
    user_1: ['user_12', 'user_32'],
    user_2: ['user_49'],
  },
}

describe('favorite slice tests', () => {
  beforeEach(() => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.FAVORITES)
  })

  afterEach(() => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.FAVORITES)
  })

  it('удаляет id, если он есть', () => {
    const state = favoritesReducer(
      initialFavorites,
      toggleLike({ currentUserId: 'user_1', userId: 'user_12' }),
    )

    expect(state.favoritesIds.user_1).toEqual(['user_32'])
  })

  it('добавляет id, если его нет', () => {
    const state = favoritesReducer(
      initialFavorites,
      toggleLike({ currentUserId: 'user_1', userId: 'user_49' }),
    )

    expect(state.favoritesIds.user_1).toEqual([
      'user_12',
      'user_32',
      'user_49',
    ])
  })

  it('у двух пользователей разное избранное', () => {
    const state = favoritesReducer(
      initialFavorites,
      toggleLike({ currentUserId: 'user_1', userId: 'user_12' }),
    )

    const rootState = { favorites: state }

    expect(favoritesSelector(rootState, 'user_1')).toEqual(['user_32'])
    expect(favoritesSelector(rootState, 'user_2')).toEqual(['user_49'])

    expect(isUserFavoritesSelector(rootState, 'user_1', 'user_49')).toBe(false)
    expect(isUserFavoritesSelector(rootState, 'user_2', 'user_49')).toBe(true)
  })

  it('у гостя избранное пустое', () => {
    const state = { favorites: initialFavorites }

    expect(favoritesSelector(state, null)).toEqual([])
    expect(isUserFavoritesSelector(state, null, 'user_12')).toBe(false)
  })

  it('восстанавливает избранное после повторного чтения из localStorage', () => {
    const state = favoritesReducer(
      initialFavorites,
      toggleLike({ currentUserId: 'user_1', userId: 'user_49' }),
    )

    const restoredState = favoritesReducer(undefined, { type: 'init' })

    expect(restoredState).toEqual(state)
  })

  it('возвращает пустое избранное при старом формате хранения', () => {
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.FAVORITES,
      JSON.stringify(['user_12', 'user_32']),
    )

    const state = favoritesReducer(undefined, { type: 'init' })

    expect(state.favoritesIds).toEqual({})
  })
})
