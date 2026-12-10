import { configureStore } from '@reduxjs/toolkit'
import { citiesReducer } from '@/entities/city'
import { categoriesReducer, skillsReducer } from '@/entities/skill'
import { usersReducer } from '@/entities/user'
import { favoritesReducer } from '@/features/favorites'
import { filtersReducer } from '@/features/filters'
import { authReducer } from '@/features/auth'
import { notificationsReducer } from '@/features/notifications'
import { getStorageItem, setStorageItem } from '@/shared/lib/storage'

type FavoritesByUser = Record<string, string[]>

export const loadFavoritesFromStorage = (): FavoritesByUser => {
  try {
    const data = getStorageItem('FAVORITES', null)

    // Старый формат не содержит информации о владельце избранного.
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return {}
    }

    const favorites: FavoritesByUser = {}

    for (const [userId, ids] of Object.entries(data)) {
      if (Array.isArray(ids) && ids.every((id) => typeof id === 'string')) {
        favorites[userId] = ids
      }
    }

    return favorites
  } catch {
    return {}
  }
}

export const store = configureStore({
  reducer: {
    cities: citiesReducer,
    categories: categoriesReducer,
    users: usersReducer,
    filters: filtersReducer,
    skills: skillsReducer,
    favorites: favoritesReducer,
    auth: authReducer,
    notifications: notificationsReducer,
  },
  preloadedState: {
    favorites: {
      favoritesIds: loadFavoritesFromStorage(),
    },
  },
})

type FavoritesStoreLike = {
  getState: () => { favorites: { favoritesIds: FavoritesByUser } }
  subscribe: (listener: () => void) => unknown
}

export const attachFavoritesPersistence = (appStore: FavoritesStoreLike): void => {
  let prevFavoritesIds = appStore.getState().favorites.favoritesIds

  appStore.subscribe(() => {
    const nextFavoritesIds = appStore.getState().favorites.favoritesIds

    if (nextFavoritesIds === prevFavoritesIds) return

    prevFavoritesIds = nextFavoritesIds

    try {
      setStorageItem('FAVORITES', nextFavoritesIds)
    } catch {
      // Хранилище недоступно или переполнено: избранное продолжает работать до перезагрузки.
    }
  })
}

attachFavoritesPersistence(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
