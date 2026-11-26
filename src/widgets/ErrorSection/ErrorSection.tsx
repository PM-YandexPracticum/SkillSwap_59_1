import type { ReactNode } from 'react'
import cn from 'classnames'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'
import styles from './ErrorSection.module.css'

type ErrorSectionProps = {
  title: string
  description: ReactNode
  image: string
  className?: string
  onHome?: () => void
}

export function ErrorSection({ title, description, image, className, onHome }: ErrorSectionProps) {
  const navigate = useNavigate()

  return (
    <section className={cn(styles.page, className)}>
      <img className={styles.image} src={image} alt="" />
      <div className={styles.message}>
        <h1 className={styles.title}>{title}</h1>
        <p>{description}</p>
      </div>
      <div className={styles.actions}>
        <Button className={styles.button} mode="secondary" label="Сообщить об ошибке" onClick={() => {}} />
        <Button className={styles.button} label="На главную" onClick={onHome ?? (() => navigate(ROUTES.HOME))} />
      </div>
    </section>
  )
}
