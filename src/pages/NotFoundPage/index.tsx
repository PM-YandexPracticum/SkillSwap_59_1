import notFoundImage from '@/shared/assets/images/not-found.svg'
import { ErrorSection } from '@/widgets/ErrorSection'

export default function NotFoundPage() {
  return (
    <ErrorSection
      image={notFoundImage}
      title="Страница не найдена"
      description={<>К сожалению, эта страница недоступна. Вернитесь<br /> на главную страницу или попробуйте позже</>}
    />
  )
}
