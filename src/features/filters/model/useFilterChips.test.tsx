import type { ReactNode } from 'react'
import { act, renderHook } from '@testing-library/react'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { describe, expect, it } from 'vitest'

import { citiesReducer, loadCities } from '@/entities/city'
import { categoriesReducer, loadCategories } from '@/entities/skill'

import filtersReducer, {
  setSkillType,
  setSubcategoryIds,
  setGender,
  setCityIds,
  setSearchQuery,
  selectActiveFiltersCount,
} from './filtersSlice'

import { useFilterChips } from './useFilterChips'

function setup() {
  const store = configureStore({
    reducer: {
      filters: filtersReducer,
      cities: citiesReducer,
      categories: categoriesReducer,
    },
  })

  store.dispatch(
    loadCities.fulfilled(
      [
        { id: 'city_1', name: 'Москва' },
        { id: 'city_2', name: 'Казань' },
      ],
      'test-request',
      undefined,
    ),
  )

  store.dispatch(
    loadCategories.fulfilled(
      [
        {
          id: 'category_languages',
          name: 'Иностранные языки',
          color: '#E7F2F7',
          icon: 'globe',
          subcategories: [
            { id: 'sub_english', name: 'Английский' },
            { id: 'sub_german', name: 'Немецкий' },
          ],
        },
      ],
      'test-request',
      undefined,
    ),
  )

  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  )

  const { result } = renderHook(() => useFilterChips(), {
    wrapper,
  })

  return { store, result }
}

describe('useFilterChips', () => {
  it('возвращает пустой список без активных фильтров', () => {
    const { result } = setup()

    expect(result.current.chips).toEqual([])
  })

  it('создаёт чипы с названиями из справочников', () => {
    const { store, result } = setup()

    act(() => {
      store.dispatch(setSkillType('learn'))
      store.dispatch(
        setSubcategoryIds(['sub_english', 'sub_german']),
      )
      store.dispatch(setGender('женский'))
      store.dispatch(setCityIds(['city_1']))
      store.dispatch(setSearchQuery('Дизайн'))
    })

    expect(result.current.chips).toEqual([
      { id: 'skillType', label: 'Хочу научиться' },
      { id: 'subcategory:sub_english', label: 'Английский' },
      { id: 'subcategory:sub_german', label: 'Немецкий' },
      { id: 'gender', label: 'Женский' },
      { id: 'city:city_1', label: 'Москва' },
    ])

    expect(result.current.chips).toHaveLength(
      selectActiveFiltersCount(store.getState()),
    )
  })

  it('удаляет только выбранную подкатегорию и город', () => {
    const { store, result } = setup()

    act(() => {
      store.dispatch(
        setSubcategoryIds(['sub_english', 'sub_german']),
      )
      store.dispatch(setCityIds(['city_1', 'city_2']))
    })

    act(() => {
      result.current.onRemove('subcategory:sub_english')
    })

    expect(store.getState().filters.subcategoryIds).toEqual([
      'sub_german',
    ])

    act(() => {
      result.current.onRemove('city:city_1')
    })

    expect(store.getState().filters.cityIds).toEqual([
      'city_2',
    ])

    expect(result.current.chips).toEqual([
      { id: 'subcategory:sub_german', label: 'Немецкий' },
      { id: 'city:city_2', label: 'Казань' },
    ])
  })

  it('сбрасывает тип навыка и пол отдельно', () => {
    const { store, result } = setup()

    act(() => {
      store.dispatch(setSkillType('teach'))
      store.dispatch(setGender('мужской'))
      store.dispatch(setCityIds(['city_1']))
    })

    act(() => {
      result.current.onRemove('skillType')
    })

    expect(store.getState().filters.skillType).toBe('all')
    expect(store.getState().filters.gender).toBe('мужской')

    act(() => {
      result.current.onRemove('gender')
    })

    expect(store.getState().filters.gender).toBe('all')
    expect(store.getState().filters.cityIds).toEqual(['city_1'])

    expect(result.current.chips).toEqual([
      { id: 'city:city_1', label: 'Москва' },
    ])
  })
})
