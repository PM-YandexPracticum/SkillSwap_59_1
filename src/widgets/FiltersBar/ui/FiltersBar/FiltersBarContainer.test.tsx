import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'

import {
  filtersReducer,
  initialFiltersState,
  selectActiveFiltersCount,
  setSearchQuery,
} from '@/features/filters'

import { citiesReducer, loadCities } from '@/entities/city'
import { categoriesReducer, loadCategories } from '@/entities/skill'

import { FiltersBarContainer } from './FiltersBarContainer'

function setup(searchQuery = '') {
  const store = configureStore({
    reducer: {
      filters: filtersReducer,
      cities: citiesReducer,
      categories: categoriesReducer,
    },
  })

  store.dispatch(
    loadCities.fulfilled(
      [{ id: 'city_1', name: 'Москва' }],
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

  store.dispatch(setSearchQuery(searchQuery))

  const user = userEvent.setup()

  const view = render(
    <Provider store={store}>
      <FiltersBarContainer />
    </Provider>,
  )

  return { store, user, ...view }
}

describe('Связка FiltersBar с Redux', () => {
  it('Изменение фильтров обновляет состояние слайса', async () => {
    const { store, user } = setup()

    await user.click(
      screen.getByRole('radio', { name: 'Хочу научиться' }),
    )

    await user.click(
      screen.getByRole('radio', { name: 'Женский' }),
    )

    await user.click(
      screen.getByRole('checkbox', { name: 'Москва' }),
    )

    await user.click(
      screen.getByRole('checkbox', { name: 'Иностранные языки' }),
    )

    expect(store.getState().filters).toEqual({
      skillType: 'learn',
      gender: 'женский',
      cityIds: ['city_1'],
      subcategoryIds: ['sub_english', 'sub_german'],
      searchQuery: '',
    })

    expect(selectActiveFiltersCount(store.getState())).toBe(5)

    expect(
      screen.getByRole('heading', { name: 'Фильтры (5)' }),
    ).toBeInTheDocument()
  })
  it('Частичный выбор подкатегорий отображает indeterminate', async () => {
    const { store, user } = setup()

    await user.click(
      screen.getByRole('button', {
        name: 'Развернуть категорию «Иностранные языки»',
      }),
    )

    await user.click(
      screen.getByRole('checkbox', { name: 'Английский' }),
    )

    expect(store.getState().filters.subcategoryIds).toEqual([
      'sub_english',
    ])

    expect(
      screen.getByRole('checkbox', { name: 'Иностранные языки' }),
    ).toBePartiallyChecked()
  })
  it('Снятие категории удаляет её подкатегории из слайса', async () => {
    const { store, user } = setup()

    const category = screen.getByRole('checkbox', {
      name: 'Иностранные языки',
    })

    await user.click(category)

    expect(store.getState().filters.subcategoryIds).toEqual([
      'sub_english',
      'sub_german',
    ])

    await user.click(category)

    expect(store.getState().filters.subcategoryIds).toEqual([])
    expect(category).not.toBeChecked()
  })
  it('Сброс очищает фильтры, но сохраняет поисковый запрос', async () => {
    const { store, user } = setup('Дизайн')

    await user.click(
      screen.getByRole('radio', { name: 'Хочу научиться' }),
    )

    await user.click(
      screen.getByRole('radio', { name: 'Женский' }),
    )

    await user.click(
      screen.getByRole('checkbox', { name: 'Москва' }),
    )

    await user.click(
      screen.getByRole('checkbox', { name: 'Иностранные языки' }),
    )

    await user.click(
      screen.getByRole('button', { name: 'Сбросить' }),
    )

    expect(store.getState().filters).toEqual({
      ...initialFiltersState,
      searchQuery: 'Дизайн',
    })

    expect(
      screen.getByRole('radio', { name: 'Всё' }),
    ).toBeChecked()

    expect(
      screen.getByRole('checkbox', { name: 'Москва' }),
    ).not.toBeChecked()

    expect(
      screen.queryByRole('button', { name: 'Сбросить' }),
    ).not.toBeInTheDocument()
  })
  it('Выбранные фильтры сохраняются после повторного монтирования', async () => {
    const { store, user, unmount } = setup()

    await user.click(
      screen.getByRole('radio', { name: 'Хочу научиться' }),
    )

    await user.click(
      screen.getByRole('checkbox', { name: 'Москва' }),
    )

    unmount()

    render(
      <Provider store={store}>
        <FiltersBarContainer />
      </Provider>,
    )

    expect(
      screen.getByRole('radio', { name: 'Хочу научиться' }),
    ).toBeChecked()

    expect(
      screen.getByRole('checkbox', { name: 'Москва' }),
    ).toBeChecked()
  })
})
