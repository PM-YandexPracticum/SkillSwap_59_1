import { useCallback, useMemo } from 'react'

import { selectCities } from '@/entities/city'
import { selectCategories } from '@/entities/skill'
import { useAppDispatch, useAppSelector } from '@/store/hooks'

import { removeFilter, selectFilters } from './filtersSlice'

type FilterChip = {
  id: string
  label: string
}

export function useFilterChips() {
  const dispatch = useAppDispatch()

  const filters = useAppSelector(selectFilters)
  const categories = useAppSelector(selectCategories)
  const cities = useAppSelector(selectCities)

  const chips = useMemo<FilterChip[]>(() => {
    const result: FilterChip[] = []

    if (filters.skillType !== 'all') {
      result.push({
        id: 'skillType',
        label:
          filters.skillType === 'learn'
            ? 'Хочу научиться'
            : 'Могу научить',
      })
    }

    filters.subcategoryIds.forEach((id) => {
      const subcategory = categories
        .flatMap((category) => category.subcategories)
        .find((item) => item.id === id)

      result.push({
        id: `subcategory:${id}`,
        label: subcategory?.name ?? id,
      })
    })

    if (filters.gender !== 'all') {
      result.push({
        id: 'gender',
        label:
          filters.gender === 'женский'
            ? 'Женский'
            : 'Мужской',
      })
    }

    filters.cityIds.forEach((id) => {
      const city = cities.find((item) => item.id === id)

      result.push({
        id: `city:${id}`,
        label: city?.name ?? id,
      })
    })

    return result
  }, [filters, categories, cities])

  const onRemove = useCallback(
    (chipId: string) => {
      if (chipId === 'skillType') {
        dispatch(removeFilter({ type: 'skillType' }))
      } else if (chipId === 'gender') {
        dispatch(removeFilter({ type: 'gender' }))
      } else if (chipId.startsWith('subcategory:')) {
        dispatch(
          removeFilter({
            type: 'subcategory',
            id: chipId.slice('subcategory:'.length),
          }),
        )
      } else if (chipId.startsWith('city:')) {
        dispatch(
          removeFilter({
            type: 'city',
            id: chipId.slice('city:'.length),
          }),
        )
      }
    },
    [dispatch],
  )

  return { chips, onRemove }
}