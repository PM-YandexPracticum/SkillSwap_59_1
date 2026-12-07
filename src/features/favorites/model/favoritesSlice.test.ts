import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { configureStore } from '@reduxjs/toolkit'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import type { FavoritesState } from './favoritesSlice'
import favoritesReducer, {
  toggleLike,
  favoritesSelector,
  isUserFavoritesSelector,
} from './favoritesSlice'
import { loadFavoritesFromStorage } from '@/store'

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
    vi.restoreAllMocks()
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

  it('редьюсер не обращается к localStorage и остается чистой функцией', () => {
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem')
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')

    const state = favoritesReducer(undefined, { type: 'init' })
    const nextState = favoritesReducer(
      state,
      toggleLike({ currentUserId: 'user_1', userId: 'user_49' }),
    )

    expect(state.favoritesIds).toEqual({})
    expect(nextState.favoritesIds.user_1).toEqual(['user_49'])
    expect(getItemSpy).not.toHaveBeenCalled()
    expect(setItemSpy).not.toHaveBeenCalled()
  })

  it('возвращает пустое избранное при старом формате хранения', () => {
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.FAVORITES,
      JSON.stringify(['user_12', 'user_32']),
    )

    expect(loadFavoritesFromStorage()).toEqual({})
  })

  it('сохраняет избранное после toggleLike и не пишет при чужих действиях', () => {
    localStorage.setItem(
      LOCAL_STORAGE_KEYS.FAVORITES,
      JSON.stringify({ user_1: ['user_12'] }),
    )

    const store = configureStore({
      reducer: {
        favorites: favoritesReducer,
        other: (state: number = 0, action: { type: string }) =>
          action.type === 'other/bump' ? state + 1 : state,
      },
      preloadedState: {
        favorites: { favoritesIds: loadFavoritesFromStorage() },
      },
    })

    let prevFavoritesIds = store.getState().favorites.favoritesIds
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')

    store.subscribe(() => {
      const nextFavoritesIds = store.getState().favorites.favoritesIds
      if (nextFavoritesIds === prevFavoritesIds) return
      prevFavoritesIds = nextFavoritesIds
      localStorage.setItem(LOCAL_STORAGE_KEYS.FAVORITES, JSON.stringify(nextFavoritesIds))
    })

    store.dispatch(toggleLike({ currentUserId: 'user_1', userId: 'user_49' }))
    store.dispatch({ type: 'other/bump' })

    expect(setItemSpy).toHaveBeenCalledTimes(1)
    expect(setItemSpy).toHaveBeenCalledWith(
      LOCAL_STORAGE_KEYS.FAVORITES,
      JSON.stringify({ user_1: ['user_12', 'user_49'] }),
    )
  })

  it('ошибка записи в localStorage не роняет toggleLike', () => {
    const store = configureStore({
      reducer: { favorites: favoritesReducer },
      preloadedState: { favorites: initialFavorites },
    })

    let prevFavoritesIds = store.getState().favorites.favoritesIds
    store.subscribe(() => {
      const nextFavoritesIds = store.getState().favorites.favoritesIds
      if (nextFavoritesIds === prevFavoritesIds) return
      prevFavoritesIds = nextFavoritesIds
      try {
        localStorage.setItem(LOCAL_STORAGE_KEYS.FAVORITES, JSON.stringify(nextFavoritesIds))
      } catch {
        // storage failure should not break app state
      }
    })

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Quota exceeded')
    })

    expect(() =>
      store.dispatch(toggleLike({ currentUserId: 'user_1', userId: 'user_12' })),
    ).not.toThrow()

    expect(favoritesSelector(store.getState(), 'user_1')).toEqual(['user_32'])
  })
})
