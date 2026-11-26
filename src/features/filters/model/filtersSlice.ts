import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { SkillType, User } from '@/shared/types'

export type SkillTypeFilter = SkillType | 'all'
export type GenderFilter = Exclude<User['gender'], 'не указан'> | 'all'

export interface FiltersState {
  skillType: SkillTypeFilter
  subcategoryIds: string[]
  gender: GenderFilter
  cityIds: string[]
  searchQuery: string
}

export interface FiltersSliceState {
  filters: FiltersState
}

export type RemovableFilter =
  | { type: 'skillType' }
  | { type: 'subcategory'; id: string }
  | { type: 'gender' }
  | { type: 'city'; id: string }

export const initialFiltersState: FiltersState = {
  skillType: 'all',
  subcategoryIds: [],
  gender: 'all',
  cityIds: [],
  searchQuery: '',
}

const filtersSlice = createSlice({
  name: 'filters',
  initialState: initialFiltersState,
  reducers: {
    setSkillType: (state, action: PayloadAction<SkillTypeFilter>) => {
      state.skillType = action.payload
    },
    setSubcategoryIds: (state, action: PayloadAction<string[]>) => {
      state.subcategoryIds = action.payload
    },
    setGender: (state, action: PayloadAction<GenderFilter>) => {
      state.gender = action.payload
    },
    setCityIds: (state, action: PayloadAction<string[]>) => {
      state.cityIds = action.payload
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload
    },
    removeFilter: (state, action: PayloadAction<RemovableFilter>) => {
      const filter = action.payload

      switch (filter.type) {
        case 'skillType':
          state.skillType = initialFiltersState.skillType
          break
        case 'subcategory':
          state.subcategoryIds = state.subcategoryIds.filter(
            (id) => id !== filter.id,
          )
          break
        case 'gender':
          state.gender = initialFiltersState.gender
          break
        case 'city':
          state.cityIds = state.cityIds.filter(
            (id) => id !== filter.id,
          )
          break
      }
    },
    resetFilters: (state) => ({
      ...initialFiltersState,
      searchQuery: state.searchQuery,
    }),
  },
})

export const {
  setSkillType,
  setSubcategoryIds,
  setGender,
  setCityIds,
  setSearchQuery,
  removeFilter,
  resetFilters,
} = filtersSlice.actions

export const selectFilters = (state: FiltersSliceState): FiltersState =>
  state.filters

export const selectActiveFiltersCount = (state: FiltersSliceState): number => {
  const { skillType, subcategoryIds, gender, cityIds } = state.filters

  return (
    Number(skillType !== 'all') +
    subcategoryIds.length +
    Number(gender !== 'all') +
    cityIds.length
  )
}

export default filtersSlice.reducer
