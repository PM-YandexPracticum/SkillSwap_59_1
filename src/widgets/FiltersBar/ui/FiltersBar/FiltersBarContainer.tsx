import { useAppDispatch, useAppSelector } from '@/store/hooks'

import {
  selectFilters,
  selectActiveFiltersCount,
  setSkillType,
  setSubcategoryIds,
  setGender,
  setCityIds,
  resetFilters,
} from '@/features/filters'

import { selectCategories } from '@/entities/skill'
import { selectCities } from '@/entities/city'

import { FiltersBar } from './FiltersBar'

import type {
  FilterOption,
  TypeFilterValue,
  GenderFilterValue,
} from '../../model/types'

const typeOptions: FilterOption<TypeFilterValue>[] = [
  { value: 'all', label: 'Всё' },
  { value: 'learn', label: 'Хочу научиться' },
  { value: 'teach', label: 'Могу научить' },
]

const genderOptions: FilterOption<GenderFilterValue>[] = [
  { value: 'all', label: 'Не имеет значения' },
  { value: 'мужской', label: 'Мужской' },
  { value: 'женский', label: 'Женский' },
]

export function FiltersBarContainer() {
  const dispatch = useAppDispatch()

  const filters = useAppSelector(selectFilters)
  const activeFiltersCount = useAppSelector(selectActiveFiltersCount)

  const categories = useAppSelector(selectCategories)
  const cities = useAppSelector(selectCities)

  return (
    <FiltersBar
      typeOptions={typeOptions}
      categoryOptions={categories}
      genderOptions={genderOptions}
      cityOptions={cities}
      selectedType={filters.skillType}
      selectedSubcategories={filters.subcategoryIds}
      selectedGender={filters.gender}
      selectedCities={filters.cityIds}
      activeFiltersCount={activeFiltersCount}
      onTypeChange={(value) => dispatch(setSkillType(value))}
      onSubcategoriesChange={(value) => dispatch(setSubcategoryIds(value))}
      onGenderChange={(value) => dispatch(setGender(value))}
      onCitiesChange={(value) => dispatch(setCityIds(value))}
      onReset={() => dispatch(resetFilters())}
    />
  )
}
