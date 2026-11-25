import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'
import { ErrorSection } from '@/shared/ui/ErrorSection'
import serverErrorImage from '@/shared/assets/images/server-error.svg'
import styles from './ServerErrorPage.module.css'

export default function ServerErrorPage({ onHome }: { onHome?: () => void }) {
  const navigate = useNavigate()

  return (
    <ErrorSection
      className={styles.page}
      image={serverErrorImage}
      title="На сервере произошла ошибка"
      description="Попробуйте позже или вернитесь на главную страницу"
      onHome={onHome ?? (() => navigate(ROUTES.HOME))}
    />
  )
}
