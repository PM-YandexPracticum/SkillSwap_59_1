import { useMemo } from 'react'
import { generatePath, useNavigate } from 'react-router-dom'

import { selectCities, selectCitiesStatus } from '@/entities/city'
import {
  selectCategories,
  selectCategoriesStatus,
  selectSkills,
  selectSkillsStatus,
} from '@/entities/skill'
import { buildUserCards, selectUsers, selectUsersStatus, UserCard } from '@/entities/user'
import { selectAuthUser } from '@/features/auth'
import { favoritesSelector, toggleLike } from '@/features/favorites'
import { filterUsers, selectFilters, useFilterChips } from '@/features/filters'
import { selectRequests } from '@/features/notifications'
import { ROUTES } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { CardsSection } from '@/widgets/CardsSection'
import { FiltersBar } from '@/widgets/FiltersBar'

import styles from './FavoritesPage.module.css'

export default function FavoritesPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const authUser = useAppSelector(selectAuthUser)
  const currentUserId = authUser?.id ?? null

  const favoriteIds = useAppSelector((state) =>
    favoritesSelector(state, currentUserId),
  )

  const exchangeRequests = useAppSelector((state) =>
    selectRequests(state, currentUserId ?? ''),
  )

  const proposedSkillIds = useMemo(
    () => new Set(exchangeRequests.map((request) => request.skillId)),
    [exchangeRequests],
  )

  const users = useAppSelector(selectUsers)
  const skills = useAppSelector(selectSkills)
  const cities = useAppSelector(selectCities)
  const categories = useAppSelector(selectCategories)
  const filters = useAppSelector(selectFilters)

  const statuses = [
    useAppSelector(selectUsersStatus),
    useAppSelector(selectSkillsStatus),
    useAppSelector(selectCitiesStatus),
    useAppSelector(selectCategoriesStatus),
  ]

  const hasError = statuses.some((status) => status === 'failed')
  const isReady = statuses.every((status) => status === 'succeeded')

  const { chips, onRemove } = useFilterChips()

  const hasActiveFilters =
    chips.length > 0 || filters.searchQuery.trim() !== ''

  const favoriteUsers = useMemo(() => {
    const favoriteSet = new Set(favoriteIds)

    return users.filter((user) => favoriteSet.has(user.id))
  }, [users, favoriteIds])

  const filteredUsers = useMemo(
    () =>
      hasActiveFilters
        ? filterUsers(favoriteUsers, skills, categories, filters)
        : favoriteUsers,
    [favoriteUsers, skills, categories, filters, hasActiveFilters],
  )

  const cards = useMemo(
    () =>
      buildUserCards(
        filteredUsers,
        skills,
        cities,
        categories,
        proposedSkillIds,
      ),
    [filteredUsers, skills, cities, categories, proposedSkillIds],
  )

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
      <FiltersBar />

      <div className={styles.content}>
        {chips.length > 0 && (
          <div className={styles.chips}>
            {chips.map((chip) => (
              <Button
                key={chip.id}
                className={styles.chip}
                label={chip.label}
                mode="secondary"
                iconName="close"
                iconPosition="right"
                onClick={() => onRemove(chip.id)}
              />
            ))}
          </div>
        )}

        {favoriteUsers.length === 0 ? (
          <section className={styles.empty}>
            <h1 className={styles.title}>Избранное</h1>
            <p className={styles.emptyText}>
              В избранном пока никого нет
            </p>
            <Button
              label="Вернуться в каталог"
              mode="primary"
              onClick={() => navigate(ROUTES.HOME)}
            />
          </section>
        ) : cards.length === 0 ? (
          <section className={styles.empty}>
            <h1 className={styles.title}>Избранное</h1>
            <p className={styles.emptyText}>Ничего не найдено</p>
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
                likesCount={card.likesCount + 1}
                isLiked
                isExchangeProposed={card.isExchangeProposed}
                onLikeClick={() => handleLikeClick(card.userId)}
                onDetailsClick={() =>
                  navigate(generatePath(ROUTES.SKILL, { id: card.skillId }))
                }
              />
            ))}
          </CardsSection>
        )}
      </div>
    </div>
  )
}
