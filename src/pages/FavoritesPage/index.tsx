import { useMemo } from 'react'
import { generatePath, useNavigate } from 'react-router-dom'

import { selectCities, selectCitiesStatus } from '@/entities/city'
import {
  selectCategories,
  selectCategoriesStatus,
  selectSkills,
  selectSkillsStatus,
} from '@/entities/skill'
import { selectUsers, selectUsersStatus, UserCard } from '@/entities/user'
import { selectAuthUser } from '@/features/auth'
import { favoritesSelector, toggleLike } from '@/features/favorites'
import { buildCatalogCards } from '@/pages/CatalogPage/model/catalog'
import { ROUTES } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { CardsSection } from '@/widgets/CardsSection'

import styles from './FavoritesPage.module.css'

export default function FavoritesPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const authUser = useAppSelector(selectAuthUser)
  const currentUserId = authUser?.id ?? null

  const favoriteIds = useAppSelector((state) => favoritesSelector(state, currentUserId))

  const users = useAppSelector(selectUsers)
  const skills = useAppSelector(selectSkills)
  const cities = useAppSelector(selectCities)
  const categories = useAppSelector(selectCategories)

  const statuses = [
    useAppSelector(selectUsersStatus),
    useAppSelector(selectSkillsStatus),
    useAppSelector(selectCitiesStatus),
    useAppSelector(selectCategoriesStatus),
  ]

  const hasError = statuses.some((status) => status === 'failed')
  const isReady = statuses.every((status) => status === 'succeeded')

  const cards = useMemo(() => {
    const favoriteSet = new Set(favoriteIds)
    const favoriteUsers = users.filter((user) => favoriteSet.has(user.id))

    return buildCatalogCards(favoriteUsers, skills, cities, categories)
  }, [users, skills, cities, categories, favoriteIds])

  if (hasError) {
    return <p role="alert">Не удалось загрузить избранное</p>
  }

  if (!isReady) {
    return <p role="status">Загрузка избранного...</p>
  }

  const handleLikeClick = (userId: string) => {
    if (!currentUserId) return

    dispatch(toggleLike({ currentUserId, userId }))
  }

  return (
    <div className={styles.page}>
      <div className={styles.content}>
        {cards.length === 0 ? (
          <section className={styles.empty}>
            <h1 className={styles.title}>Избранное</h1>
            <p className={styles.emptyText}>В избранном пока никого нет</p>
            <Button
              label="Вернуться в каталог"
              mode="primary"
              onClick={() => navigate(ROUTES.HOME)}
            />
          </section>
        ) : (
          <CardsSection title="Избранное">
            {cards.map((card) => (
              <UserCard
                key={card.userId}
                avatarUrl={card.avatarUrl}
                name={card.name}
                subtitle={card.subtitle}
                teachTag={card.teachTag}
                learnTags={card.learnTags}
                // человек в избранном, значит свой лайк уже учтён
                likesCount={card.likesCount + 1}
                isLiked
                onLikeClick={() => handleLikeClick(card.userId)}
                onDetailsClick={() => navigate(generatePath(ROUTES.SKILL, { id: card.skillId }))}
              />
            ))}
          </CardsSection>
        )}
      </div>
    </div>
  )
}