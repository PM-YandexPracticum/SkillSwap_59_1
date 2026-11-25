import { Radio } from '@/shared/ui/Radio'

import type {
  FilterOption,
  TypeFilterValue,
} from '../../model/types'

import styles from './TypeFilter.module.css'

type TypeFilterProps = {
  options: FilterOption<TypeFilterValue>[]
  value: TypeFilterValue
  onChange: (value: TypeFilterValue) => void
}

export function TypeFilter({
  options,
  value,
  onChange,
}: TypeFilterProps) {
  return (
    <div className={styles.root}>
      {options.map((option) => (
        <Radio
          key={option.value}
          name="skillType"
          label={option.label}
          value={option.value}
          checked={value === option.value}
          onChange={() => onChange(option.value)}
        />
      ))}
    </div>
  )
}
