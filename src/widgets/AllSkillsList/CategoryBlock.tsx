import styles from './CategoryBlock.module.css'
import type { Category } from '@/shared/types'

type CategoryBlockProps = {
  category: Category
  children: React.ReactNode
}
export function CategoryBlock({ category, children }: CategoryBlockProps) {
  return (
    <section className={styles.categoryBlock}>
      <div className={styles.iconContent} style={{ backgroundColor: category.color }}>
        {children}
      </div>
      <div className={styles.content}>
        <h2 className={styles.title}>{category.name}</h2>
        <ul className={styles.list}>
          {category.subcategories.map((skill) => (
            <li key={skill.id} className={styles.item}>
              {skill.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
