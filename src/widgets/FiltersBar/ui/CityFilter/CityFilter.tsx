import { useState } from 'react'

import { Checkbox } from '@/shared/ui/Checkbox'
import { Button } from '@/shared/ui/Button'
import type { City } from '@/shared/types'

import styles from './CityFilter.module.css'

export type CityFilterProps = {
  options: City[]
  value: string[]
  onChange: (value: string[]) => void
}

const VISIBLE_CITIES_COUNT = 5

export function CityFilter({
  options,
  value,
  onChange,
}: CityFilterProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const visibleOptions = isExpanded
    ? options
    : options.slice(0, VISIBLE_CITIES_COUNT)

  function handleChange(cityId: string, checked: boolean) {
    if (checked) {
      onChange([...value, cityId])
    } else {
      onChange(value.filter((id) => id !== cityId))
    }
  }

  return (
    <section className={styles.root}>
      <h3 className={styles.title}>Город</h3>

      <div className={styles.options}>
        {visibleOptions.map((city) => (
          <Checkbox
            key={city.id}
            label={city.name}
            checked={value.includes(city.id)}
            onChange={(checked) => handleChange(city.id, checked)}
          />
        ))}
      </div>

      {options.length > VISIBLE_CITIES_COUNT && (
        <Button
          label={isExpanded ? 'Свернуть' : 'Все города'}
          mode="link"
          iconName="chevronDown"
          iconPosition="right"
          className={`${styles.toggleButton} ${
            isExpanded ? styles.expanded : ''
          }`}
          onClick={() => setIsExpanded((prev) => !prev)}
        />
      )}
    </section>
  )
}
