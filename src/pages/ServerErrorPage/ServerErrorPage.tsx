import { ErrorSection } from '@/widgets/ErrorSection'
import serverErrorImage from '@/shared/assets/images/server-error.svg'
import styles from './ServerErrorPage.module.css'

export default function ServerErrorPage({ onHome }: { onHome?: () => void }) {
  return (
    <ErrorSection
      className={styles.page}
      image={serverErrorImage}
      title="На сервере произошла ошибка"
      description="Попробуйте позже или вернитесь на главную страницу"
      onHome={onHome}
    />
  )
}
