import type { ReactNode } from 'react'
import cn from 'classnames'
import { Button } from '@/shared/ui/Button'
import styles from './ErrorSection.module.css'

type ErrorSectionProps = {
  image: string
  title: string
  description: ReactNode
  onHome: () => void
  className?: string
}

export function ErrorSection({ image, title, description, onHome, className }: ErrorSectionProps) {
  return (
    <section className={cn(styles.page, className)}>
      <img className={styles.image} src={image} alt="" />
      <div className={styles.message}>
        <h1 className={styles.title}>{title}</h1>
        <p>{description}</p>
      </div>
      <div className={styles.actions}>
        <Button className={styles.button} mode="secondary" label="Сообщить об ошибке" onClick={() => {}} />
        <Button className={styles.button} label="На главную" onClick={onHome} />
      </div>
    </section>
  )
}
