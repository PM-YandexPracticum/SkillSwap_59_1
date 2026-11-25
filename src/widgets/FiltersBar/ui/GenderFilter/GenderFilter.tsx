import { Radio } from '@/shared/ui/Radio'

import type {
  FilterOption,
  GenderFilterValue,
} from '../../model/types'

import styles from './GenderFilter.module.css'

type GenderFilterProps = {
  options: FilterOption<GenderFilterValue>[]
  value: GenderFilterValue
  onChange: (value: GenderFilterValue) => void
}

export function GenderFilter({
  options,
  value,
  onChange,
}: GenderFilterProps) {
  return (
    <section className={styles.root}>
      <h3 className={styles.title}>Пол автора</h3>

      <div className={styles.options}>
        {options.map((option) => (
          <Radio
            key={option.value}
            name="gender"
            label={option.label}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
        ))}
      </div>
    </section>
  )
}
