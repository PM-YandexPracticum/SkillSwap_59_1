
import { useState } from 'react'

import { useAppSelector } from '@/store/hooks'
import { selectCategories } from '@/entities/skill'

import { Select } from '@/shared/ui/Select'
import { Tag } from '@/shared/ui/Tag'
import { Icon } from '@/shared/ui/Icon'

import styles from './LearnSkillsPicker.module.css'

export interface LearnSkillsPickerProps {
  value: string[]
  onChange: (value: string[]) => void
  error?: string
}

export function LearnSkillsPicker({
  value,
  onChange,
  error,
}: LearnSkillsPickerProps) {
  const categories = useAppSelector(selectCategories)

  const [selectedCategoryId, setSelectedCategoryId] = useState('')

  const selectedCategory = categories.find(
    (category) => category.id === selectedCategoryId
  )

  const categoryOptions = categories.map((category) => ({
    value: category.id,
    label: category.name,
  }))

  const subcategoryOptions = (selectedCategory?.subcategories ?? [])
    .filter((subcategory) => !value.includes(subcategory.id))
    .map((subcategory) => ({
      value: subcategory.id,
      label: subcategory.name,
    }))

  const allSubcategories = categories.flatMap((category) =>
    category.subcategories.map((subcategory) => ({
      ...subcategory,
      color: category.color,
    }))
  )

  const handleSubcategoryChange = (subcategoryId: string) => {
    if (
      !selectedCategory?.subcategories.some(
        (subcategory) => subcategory.id === subcategoryId
      ) ||
      value.includes(subcategoryId)
    ) {
      return
    }

    onChange([...value, subcategoryId])
    setSelectedCategoryId('')
  }

  const handleRemove = (subcategoryId: string) => {
    onChange(value.filter((id) => id !== subcategoryId))
  }

  return (
    <div className={styles.root}>
      <Select
        label="Категория навыка, которому хотите научиться"
        placeholder="Выберите категорию"
        options={categoryOptions}
        value={selectedCategoryId}
        onChange={setSelectedCategoryId}
      />

      <Select
        label="Подкатегория навыка, которому хотите научиться"
        placeholder="Выберите подкатегорию"
        options={subcategoryOptions}
        value=""
        onChange={handleSubcategoryChange}
      />

      {value.length > 0 && (
        <div className={styles.tags}>
          {value.map((subcategoryId) => {
            const subcategory = allSubcategories.find(
              (item) => item.id === subcategoryId
            )

            if (!subcategory) return null

            return (
              <Tag
                key={subcategory.id}
                label={subcategory.name}
                variant="skill"
                color={subcategory.color}
              >
                <button
                  type="button"
                  className={styles.removeButton}
                  aria-label={`Удалить ${subcategory.name}`}
                  onClick={() => handleRemove(subcategory.id)}
                >
                  <Icon
                    name="close"
                    className={styles.removeIcon}
                  />
                </button>
              </Tag>
            )
          })}
        </div>
      )}

      {error && (
        <span role="alert" className={styles.errorText}>
          {error}
        </span>
      )}
    </div>
  )
}
