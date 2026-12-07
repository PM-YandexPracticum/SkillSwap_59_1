import { Outlet } from 'react-router-dom'

import { selectUsers } from '@/entities/user'
import { selectAuthUser } from '@/features/auth'
import { NotificationToasts } from '@/features/notifications/ui/NotificationToasts'
import { useAppSelector } from '@/store/hooks'
import { Footer } from '@/widgets/Footer'
import { Header } from '@/widgets/Header'

import styles from './MainLayout.module.css'

export function MainLayout() {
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
    </div>
  )
}
