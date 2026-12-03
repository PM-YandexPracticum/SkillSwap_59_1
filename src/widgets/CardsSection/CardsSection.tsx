import styles from './CardsSection.module.css'

type CardsSectionType = {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
  cardsClassName?: string
}

export function CardsSection({ title, action, children, cardsClassName }: CardsSectionType) {
  return (
    <section className={styles.cardsSection}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        {action}
      </div>
      <div className={`${styles.cards} ${cardsClassName || ''}`}>{children}</div>
    </section>
  )
}
