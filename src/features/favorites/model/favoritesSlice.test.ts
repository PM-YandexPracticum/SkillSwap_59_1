import { describe, it, expect } from 'vitest';
import { FavoritesState } from './favoritesSlice';
import favoritesReducer, { toggleLike, clearFavorites } from './favoritesSlice';

const initialFavorites: FavoritesState = {
    favoritesIds: ['user_1', 'user_12', 'user_32']
}

describe('favorite slice tests', () => {

  it('удаляет id, если он есть', () => {
    const state = favoritesReducer(initialFavorites, toggleLike('user_12'));
    expect(state.favoritesIds).toEqual(['user_1', 'user_32']);
  });

  it('добавляет id, если его нет', () => {
    const state = favoritesReducer(initialFavorites, toggleLike('user_49'));
    expect(state.favoritesIds).toEqual(['user_1', 'user_12', 'user_32', 'user_49']);
  });

  it('очистка избранного', () => {
    const state = favoritesReducer(initialFavorites, clearFavorites());
    expect(state.favoritesIds).toEqual([]);
  });

});
