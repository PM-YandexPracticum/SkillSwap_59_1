import { Button } from '@/shared/ui/Button'
import type { City } from '@/shared/types'

import { TypeFilter } from '../TypeFilter/TypeFilter'
import { GenderFilter } from '../GenderFilter/GenderFilter'
import { CityFilter } from '../CityFilter/CityFilter'

import type {
  FilterOption,
  TypeFilterValue,
  GenderFilterValue,
} from '../../model/types'

import styles from './FiltersBar.module.css'

export type FiltersBarProps = {
  typeOptions: FilterOption<TypeFilterValue>[]
  genderOptions: FilterOption<GenderFilterValue>[]
  cityOptions: City[]

  selectedType: TypeFilterValue
  selectedGender: GenderFilterValue
  selectedCities: string[]

  activeFiltersCount: number

  onTypeChange: (value: TypeFilterValue) => void
  onGenderChange: (value: GenderFilterValue) => void
  onCitiesChange: (value: string[]) => void

  onReset: () => void
}

export function FiltersBar({
  typeOptions,
  genderOptions,
  cityOptions,
  selectedType,
  selectedGender,
  selectedCities,
  activeFiltersCount,
  onTypeChange,
  onGenderChange,
  onCitiesChange,
  onReset,
}: FiltersBarProps) {
  const hasActiveFilters = activeFiltersCount > 0

  return (
    <aside className={styles.root}>
      <header className={styles.header}>
        <h2 className={styles.title}>
          Фильтры
          {hasActiveFilters && ` (${activeFiltersCount})`}
        </h2>

        {hasActiveFilters && (
          <Button
            label="Сбросить"
            mode="link"
            iconName="close"
            iconPosition="right"
            className={styles.resetButton}
            onClick={onReset}
          />
        )}
      </header>

      <TypeFilter
        options={typeOptions}
        value={selectedType}
        onChange={onTypeChange}
      />

      <GenderFilter
        options={genderOptions}
        value={selectedGender}
        onChange={onGenderChange}
      />

      <CityFilter
        options={cityOptions}
        value={selectedCities}
        onChange={onCitiesChange}
      />
    </aside>
  )
}
