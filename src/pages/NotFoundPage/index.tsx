import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'
import { ErrorSection } from '@/shared/ui/ErrorSection'
import notFoundImage from '@/shared/assets/images/not-found.svg'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <ErrorSection
      image={notFoundImage}
      title="Страница не найдена"
      description={<>К сожалению, эта страница недоступна. Вернитесь<br /> на главную страницу или попробуйте позже</>}
      onHome={() => navigate(ROUTES.HOME)}
    />
  )
}
