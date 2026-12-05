import { useState } from 'react'
import cn from 'classnames'

import { Button } from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { Icon } from '@/shared/ui/Icon'
import type { Category } from '@/shared/types'

import styles from './SkillsFilter.module.css'

const VISIBLE_CATEGORIES_COUNT = 3

export type SkillsFilterProps = {
  options: Category[]
  value: string[]
  onChange: (value: string[]) => void
}

export function SkillsFilter({ options, value, onChange }: SkillsFilterProps) {
  const [expandedIds, setExpandedIds] = useState<string[]>([])
  const [isExpanded, setIsExpanded] = useState(false)

  const visibleOptions = isExpanded ? options : options.slice(0, VISIBLE_CATEGORIES_COUNT)

  const selected = new Set(value)

  const toggleExpanded = (categoryId: string) => {
    setExpandedIds((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId],
    )
  }

  // Отметили категорию - отмечаем все её подкатегории, сняли - снимаем все
  const handleCategoryChange = (category: Category, checked: boolean) => {
    const categorySubIds = category.subcategories.map((sub) => sub.id)
    const rest = value.filter((id) => !categorySubIds.includes(id))

    onChange(checked ? [...rest, ...categorySubIds] : rest)
  }

  const handleSubcategoryChange = (subcategoryId: string, checked: boolean) => {
    onChange(checked ? [...value, subcategoryId] : value.filter((id) => id !== subcategoryId))
  }

  return (
    <section className={styles.root}>
      <h3 className={styles.title}>Навыки</h3>

      <div className={styles.content}>
        <ul className={styles.categories}>
          {visibleOptions.map((category) => {
            const total = category.subcategories.length
            const selectedCount = category.subcategories.filter((sub) =>
              selected.has(sub.id),
            ).length
            const allSelected = total > 0 && selectedCount === total
            const partlySelected = selectedCount > 0 && !allSelected
            const isExpanded = expandedIds.includes(category.id)
            const subcategoriesId = `skills-filter-${category.id}`
            const action = isExpanded ? 'Свернуть' : 'Развернуть'
            const toggleLabel = `${action} категорию «${category.name}»`

            return (
              <li key={category.id} className={styles.category}>
                <div className={styles.categoryRow}>
                  <Checkbox
                    label={category.name}
                    checked={allSelected}
                    indeterminate={partlySelected}
                    onChange={(checked) => handleCategoryChange(category, checked)}
                  />
                  <button
                    type="button"
                    className={styles.toggle}
                    aria-expanded={isExpanded}
                    aria-label={toggleLabel}
                    onClick={() => toggleExpanded(category.id)}
                  >
                    <Icon
                      name="chevronDown"
                      className={cn(styles.chevron, isExpanded && styles.chevronOpen)}
                    />
                  </button>
                </div>

                {isExpanded && (
                  <ul id={subcategoriesId} className={styles.subcategories}>
                    {category.subcategories.map((sub) => (
                      <li key={sub.id}>
                        <Checkbox
                          label={sub.name}
                          checked={selected.has(sub.id)}
                          onChange={(checked) => handleSubcategoryChange(sub.id, checked)}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>

        {options.length > VISIBLE_CATEGORIES_COUNT && (
          <Button
            label={isExpanded ? 'Свернуть' : 'Все категории'}
            mode="link"
            iconName="chevronDown"
            iconPosition="right"
            className={`${styles.allCategories} ${isExpanded ? styles.allCategoriesExpanded : ''}`}
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded((prev) => !prev)}
          />
        )}
      </div>
    </section>
  )
}
