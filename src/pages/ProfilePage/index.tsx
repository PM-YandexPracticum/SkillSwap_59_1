import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectAuthUser } from '@/features/auth'
import { selectUserById, selectUsersStatus, updateUser } from '@/entities/user'
import { selectCities, selectCitiesStatus } from '@/entities/city'
import { ProfileForm } from '@/features/profile/ui/ProfileForm'
import { Link } from 'react-router-dom'
import { Icon } from '@/shared/ui/Icon'
import { ROUTES } from '@/shared/lib/constants'
import styles from './ProfilePage.module.css'

export default function ProfilePage() {
  const dispatch = useAppDispatch()
  const authUser = useAppSelector(selectAuthUser)
  const user = useAppSelector((state) =>
    authUser ? selectUserById(state, authUser.id) : undefined,
  )
  const cities = useAppSelector(selectCities)
  const usersStatus = useAppSelector(selectUsersStatus)
  const citiesStatus = useAppSelector(selectCitiesStatus)

  if (usersStatus === 'failed' || citiesStatus === 'failed') {
    return (
      <p className={styles.status} role="alert">
        Не удалось загрузить данные профиля
      </p>
    )
  }

  if (
    usersStatus === 'loading' ||
    usersStatus === 'idle' ||
    citiesStatus === 'loading' ||
    citiesStatus === 'idle'
  ) {
    return (
      <p className={styles.status} role="status">
        Загрузка профиля...
      </p>
    )
  }

  if (!user) {
    return (
      <p className={styles.status} role="alert">
        Пользователь не найден
      </p>
    )
  }

  return (
    <div className={styles.page}>
      <nav className={styles.menu} aria-label="Меню профиля">
        <button type="button" className={styles.menuItem}>
          <Icon name="request" className={styles.menuIcon} />
          Заявки
        </button>

        <button type="button" className={styles.menuItem}>
          <Icon name="message-text" className={styles.menuIcon} />
          Мои обмены
        </button>

        <Link to={ROUTES.FAVORITES} className={styles.menuItem}>
          <Icon name="heart" className={styles.menuIcon} />
          Избранное
        </Link>

        <button type="button" className={styles.menuItem}>
          <Icon name="lightbulb" className={styles.menuIcon} />
          Мои навыки
        </button>

        <Link
          to={ROUTES.PROFILE}
          className={`${styles.menuItem} ${styles.menuItemActive}`}
          aria-current="page"
        >
          <Icon name="user" className={styles.menuIcon} />
          Личные данные
        </Link>
      </nav>

      <section className={styles.content} aria-label="Личные данные">
        <ProfileForm
          key={user.id}
          user={user}
          cities={cities}
          onSubmit={async (values) => {
            await dispatch(updateUser({ id: user.id, changes: values })).unwrap()
          }}
        />
      </section>
    </div>
  )
}
