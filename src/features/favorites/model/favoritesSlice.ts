import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'

export type FavoritesState = {
  favoritesIds: Record<string, string[]>
}
type ToggleLikePayload = {
  currentUserId: string
  userId: string
}

const getFromStorage = (): Record<string, string[]> => {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEYS.FAVORITES)

    if (!data) return {}

    const parsedData = JSON.parse(data)
    // Старый формат не содержит информации о владельце избранного.
    if (!parsedData || typeof parsedData !== 'object' || Array.isArray(parsedData)) {
      return {}
    }

    const favorites: Record<string, string[]> = {}

    for (const [userId, ids] of Object.entries(parsedData)) {
      if (Array.isArray(ids) && ids.every((id) => typeof id === 'string')) {
        favorites[userId] = ids
      }
    }

    return favorites
  } catch {
    return {}
  }
}

const initialState = (): FavoritesState => ({
  favoritesIds: getFromStorage(),
})
const emptyFavorites: string[] = []
const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  selectors: {
    favoritesSelector: (state, currentUserId: string | null) =>
      currentUserId ? (state.favoritesIds[currentUserId] ?? emptyFavorites) : emptyFavorites,

    isUserFavoritesSelector: (state, currentUserId: string | null, userId: string) =>
      currentUserId ? (state.favoritesIds[currentUserId]?.includes(userId) ?? false) : false,
  },

  reducers: {
    toggleLike(state, action: PayloadAction<ToggleLikePayload>) {
      const { currentUserId, userId } = action.payload

      if (!currentUserId) return

      if (!state.favoritesIds[currentUserId]) {
        state.favoritesIds[currentUserId] = []
      }

      const favorites = state.favoritesIds[currentUserId]
      const favoritesIdx = favorites.indexOf(userId)

      if (favoritesIdx === -1) {
        favorites.push(userId)
      } else {
        favorites.splice(favoritesIdx, 1)
      }

      localStorage.setItem(LOCAL_STORAGE_KEYS.FAVORITES, JSON.stringify(state.favoritesIds))
    },
  },
})

export const { toggleLike } = favoritesSlice.actions
export const { favoritesSelector, isUserFavoritesSelector } = favoritesSlice.selectors

export default favoritesSlice.reducer
