import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type FavoritesState = {
  favoritesIds: Record<string, string[]>
}
type ToggleLikePayload = {
  currentUserId: string
  userId: string
}

const initialState: FavoritesState = {
  favoritesIds: {},
}

const emptyFavorites: string[] = []

const favoritesSetCache = new WeakMap<string[], ReadonlySet<string>>()

const getFavoritesSet = (ids: string[]): ReadonlySet<string> => {
  let favoritesSet = favoritesSetCache.get(ids)

  if (!favoritesSet) {
    favoritesSet = new Set(ids)
    favoritesSetCache.set(ids, favoritesSet)
  }

  return favoritesSet
}

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  selectors: {
    favoritesSelector: (state, currentUserId: string | null) =>
      currentUserId ? (state.favoritesIds[currentUserId] ?? emptyFavorites) : emptyFavorites,

    isUserFavoritesSelector: (state, currentUserId: string | null, userId: string) => {
      if (!currentUserId) return false

      const favorites = state.favoritesIds[currentUserId]
      return favorites ? getFavoritesSet(favorites).has(userId) : false
    },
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
    },
  },
})

export const { toggleLike } = favoritesSlice.actions
export const { favoritesSelector, isUserFavoritesSelector } = favoritesSlice.selectors

export default favoritesSlice.reducer
