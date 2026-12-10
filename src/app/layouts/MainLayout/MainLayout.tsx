import { Outlet, useLocation, useNavigate } from 'react-router-dom'

import { selectUsers } from '@/entities/user'
import { selectAuthUser } from '@/features/auth'
import { NotificationToasts } from '@/features/notifications/ui/NotificationToasts'
import { Icon } from '@/shared/ui/Icon'
import { InfoModal } from '@/shared/ui/InfoModal'
import { useAppSelector } from '@/store/hooks'
import { Footer } from '@/widgets/Footer'
import { Header } from '@/widgets/Header'

import styles from './MainLayout.module.css'

interface MainLocationState {
  registrationCompleted?: boolean
}

export function MainLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as MainLocationState | null
  const isRegistrationCompleted = state?.registrationCompleted === true

  function closeRegistrationModal() {
    navigate(location.pathname + location.search + location.hash, {
      replace: true,
      state: { ...state, registrationCompleted: false },
    })
  }

  const authUser = useAppSelector(selectAuthUser)
  const users = useAppSelector(selectUsers)

  const currentUser = authUser
    ? users.find((user) => user.id === authUser.id)
    : undefined

  return (
    <div className={styles.layout}>
      <Header
        user={
          currentUser
            ? { name: currentUser.name, avatarUrl: currentUser.avatarUrl }
            : null
        }
      />

      <NotificationToasts />

      <main className={styles.main}>
        <Outlet />
      </main>

      <Footer />

      <InfoModal
        isOpen={isRegistrationCompleted}
        onClose={closeRegistrationModal}
        icon={<Icon name="done" />}
        title="Ваше предложение создано"
        text="Теперь вы можете предложить обмен"
      />
    </div>
  )
}
