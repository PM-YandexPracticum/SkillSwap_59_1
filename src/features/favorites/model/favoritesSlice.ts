import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants';

export type FavoritesState = {
  favoritesIds: string[];
};

const getFromStorage = (): string[] => {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEYS.FAVORITES);
    
    if (!data) return [];

    const parsedData = JSON.parse(data);
    return Array.isArray(parsedData) ? parsedData : [];
  } catch {
    return [];
  }
}

const initialState: FavoritesState = {
  favoritesIds: getFromStorage(),
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  selectors: {
    favoritesSelector: (state) => state.favoritesIds,
    isUserFavoritesSelector: (state, id: string) => state.favoritesIds.includes(id),
  },
  reducers: {
    toggleLike(state, action: PayloadAction<string>) {
      const userId = action.payload; 
      const favoritesIdx = state.favoritesIds.indexOf(userId);

      if (favoritesIdx === -1) {
        state.favoritesIds.push(userId);
      } else {
        state.favoritesIds.splice(favoritesIdx, 1);
      }

      localStorage.setItem(LOCAL_STORAGE_KEYS.FAVORITES, JSON.stringify(state.favoritesIds));
    },

    clearFavorites(state) {
        state.favoritesIds = [];
        localStorage.removeItem(LOCAL_STORAGE_KEYS.FAVORITES);
    }
  },
});

export const { toggleLike, clearFavorites } = favoritesSlice.actions;
export const { favoritesSelector, isUserFavoritesSelector } = favoritesSlice.selectors;

export default favoritesSlice.reducer;
