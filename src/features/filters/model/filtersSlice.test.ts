import { configureStore } from '@reduxjs/toolkit'
import { describe, expect, it } from 'vitest'

import filtersReducer, {
  removeFilter,
  resetFilters,
  selectActiveFiltersCount,
  selectFilters,
  setCityIds,
  setGender,
  setSearchQuery,
  setSkillType,
  setSubcategoryIds,
} from './filtersSlice'

const createTestStore = () =>
  configureStore({
    reducer: {
      filters: filtersReducer,
    },
  })

describe('filtersSlice', () => {
  it('returns the initial state', () => {
    const store = createTestStore()

    expect(selectFilters(store.getState())).toEqual({
      skillType: 'all',
      subcategoryIds: [],
      gender: 'all',
      cityIds: [],
      searchQuery: '',
    })

    expect(selectActiveFiltersCount(store.getState())).toBe(0)
  })

  it('updates all filters and search query', () => {
    const store = createTestStore()

    store.dispatch(setSkillType('teach'))
    store.dispatch(setSubcategoryIds(['subcategory-1', 'subcategory-2']))
    store.dispatch(setGender('женский'))
    store.dispatch(setCityIds(['city-1']))
    store.dispatch(setSearchQuery('Дизайн'))

    expect(selectFilters(store.getState())).toEqual({
      skillType: 'teach',
      subcategoryIds: ['subcategory-1', 'subcategory-2'],
      gender: 'женский',
      cityIds: ['city-1'],
      searchQuery: 'Дизайн',
    })
  })

  it('removes the skill type filter', () => {
    const store = createTestStore()

    store.dispatch(setSkillType('learn'))
    store.dispatch(removeFilter({ type: 'skillType' }))

    expect(selectFilters(store.getState()).skillType).toBe('all')
  })

  it('removes only the selected subcategory', () => {
    const store = createTestStore()

    store.dispatch(setSubcategoryIds(['subcategory-1', 'subcategory-2']))
    store.dispatch(removeFilter({ type: 'subcategory', id: 'subcategory-1' }))

    expect(selectFilters(store.getState()).subcategoryIds).toEqual([
      'subcategory-2',
    ])
  })

  it('removes the gender filter', () => {
    const store = createTestStore()

    store.dispatch(setGender('мужской'))
    store.dispatch(removeFilter({ type: 'gender' }))

    expect(selectFilters(store.getState()).gender).toBe('all')
  })

  it('removes only the selected city', () => {
    const store = createTestStore()

    store.dispatch(setCityIds(['city-1', 'city-2']))
    store.dispatch(removeFilter({ type: 'city', id: 'city-1' }))

    expect(selectFilters(store.getState()).cityIds).toEqual(['city-2'])
  })

  it('preserves other filters when removing a filter', () => {
    const store = createTestStore()

    store.dispatch(setSkillType('teach'))
    store.dispatch(setCityIds(['city-1']))
    store.dispatch(setSearchQuery('Дизайн'))
    store.dispatch(removeFilter({ type: 'city', id: 'city-1' }))

    expect(selectFilters(store.getState())).toEqual({
      skillType: 'teach',
      subcategoryIds: [],
      gender: 'all',
      cityIds: [],
      searchQuery: 'Дизайн',
    })
  })

  it('resets sidebar filters without clearing the search query', () => {
    const store = createTestStore()

    store.dispatch(setSkillType('learn'))
    store.dispatch(setSubcategoryIds(['subcategory-1']))
    store.dispatch(setGender('женский'))
    store.dispatch(setCityIds(['city-1']))
    store.dispatch(setSearchQuery('Дизайн'))
    store.dispatch(resetFilters())

    expect(selectFilters(store.getState())).toEqual({
      skillType: 'all',
      subcategoryIds: [],
      gender: 'all',
      cityIds: [],
      searchQuery: 'Дизайн',
    })

    expect(selectActiveFiltersCount(store.getState())).toBe(0)
  })

  it('counts active filters without the search query', () => {
    const store = createTestStore()

    store.dispatch(setSearchQuery('Дизайн'))

    expect(selectActiveFiltersCount(store.getState())).toBe(0)

    store.dispatch(setSkillType('teach'))
    store.dispatch(setSubcategoryIds(['subcategory-1', 'subcategory-2']))
    store.dispatch(setGender('женский'))
    store.dispatch(setCityIds(['city-1']))

    expect(selectActiveFiltersCount(store.getState())).toBe(5)

    store.dispatch(removeFilter({ type: 'city', id: 'city-1' }))

    expect(selectActiveFiltersCount(store.getState())).toBe(4)
  })
})
