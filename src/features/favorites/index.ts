export { default as favoritesReducer } from './model/favoritesSlice';

export { toggleLike, clearFavorites } from './model/favoritesSlice';

export {
  favoritesSelector,
  isUserFavoritesSelector,
} from './model/favoritesSlice';

export type { FavoritesState } from './model/favoritesSlice';