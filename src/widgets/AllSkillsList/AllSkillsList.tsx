import styles from './AllSkillsList.module.css'
import { CategoryBlock } from './CategoryBlock'
import { Icon } from '@/shared/ui/Icon'
import type { ComponentProps } from 'react'
import { useAppSelector } from '@/store/hooks'

export function AllSkillsList() {
  const categories = useAppSelector((state) => state.categories.items)
  return (
    <article className={styles.container}>
      <div className={styles.content}>
        {categories.map((category) => {
          return (
            <CategoryBlock key={category.id} category={category}>
              <Icon
                name={category.icon as ComponentProps<typeof Icon>['name']}
                className={styles.iconSvg}
              />
            </CategoryBlock>
          )
        })}
      </div>
    </article>
  )
}
