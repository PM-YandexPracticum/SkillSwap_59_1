import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { generatePath, useNavigate } from 'react-router-dom'

import { selectCities, selectCitiesStatus } from '@/entities/city'
import {
  selectCategories,
  selectCategoriesStatus,
  selectSkills,
  selectSkillsStatus,
} from '@/entities/skill'
import { selectUsers, selectUsersStatus, UserCard } from '@/entities/user'
import { filterUsers, selectFilters, useFilterChips } from '@/features/filters'
import { ROUTES } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll'
import { useAppSelector } from '@/store/hooks'
import { CardsSection } from '@/widgets/CardsSection'
import { FiltersBar } from '@/widgets/FiltersBar'

import { buildCatalogCards, buildCatalogSections } from './model/catalog'
import type { CatalogCard } from './model/catalog'

import styles from './CatalogPage.module.css'

const INITIAL_SECTION_COUNT = 3
const INITIAL_RECOMMENDED_COUNT = 6
const LOAD_MORE_COUNT = 6

type CatalogSectionsProps = {
  sections: ReturnType<typeof buildCatalogSections>
  renderCards: (cards: CatalogCard[]) => ReactNode
}

function CatalogSections({
  sections,
  renderCards,
}: CatalogSectionsProps) {
  const [popularCount, setPopularCount] = useState(INITIAL_SECTION_COUNT)
  const [newestCount, setNewestCount] = useState(INITIAL_SECTION_COUNT)

  const { visibleCount, hasMore, targetRef } = useInfiniteScroll({
    totalItems: sections.recommended.length,
    initialCount: INITIAL_RECOMMENDED_COUNT,
    step: LOAD_MORE_COUNT,
    delay: 1000,
  })

  const hasMorePopular = popularCount < sections.popular.length
  const hasMoreNewest = newestCount < sections.newest.length

  const handleLoadMorePopular = () => {
    setPopularCount((prev) =>
      Math.min(prev + LOAD_MORE_COUNT, sections.popular.length),
    )
  }

  const handleLoadMoreNewest = () => {
    setNewestCount((prev) =>
      Math.min(prev + LOAD_MORE_COUNT, sections.newest.length),
    )
  }

  return (
    <div className={styles.sections}>
      <CardsSection
        title="Популярное"
        action={
          hasMorePopular ? (
            <Button
              label="Смотреть все"
              mode="link"
              iconName="right"
              iconPosition="right"
              onClick={handleLoadMorePopular}
            />
          ) : undefined
        }
      >
        {renderCards(sections.popular.slice(0, popularCount))}
      </CardsSection>

      <CardsSection
        title="Новое"
        action={
          hasMoreNewest ? (
            <Button
              label="Смотреть все"
              mode="link"
              iconName="right"
              iconPosition="right"
              onClick={handleLoadMoreNewest}
            />
          ) : undefined
        }
      >
        {renderCards(sections.newest.slice(0, newestCount))}
      </CardsSection>

      <div>
        <CardsSection title="Рекомендуем">
          {renderCards(sections.recommended.slice(0, visibleCount))}
        </CardsSection>

        {hasMore && (
          <div
            ref={targetRef}
            className={styles.scrollTarget}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  )
}

export default function CatalogPage() {
  const navigate = useNavigate()

  const users = useAppSelector(selectUsers)
  const skills = useAppSelector(selectSkills)
  const cities = useAppSelector(selectCities)
  const categories = useAppSelector(selectCategories)

  const usersStatus = useAppSelector(selectUsersStatus)
  const skillsStatus = useAppSelector(selectSkillsStatus)
  const citiesStatus = useAppSelector(selectCitiesStatus)
  const categoriesStatus = useAppSelector(selectCategoriesStatus)
  const filters = useAppSelector(selectFilters)

  const statuses = [usersStatus, skillsStatus, citiesStatus, categoriesStatus]

  const hasError = statuses.some((status) => status === 'failed')
  const isReady = statuses.every((status) => status === 'succeeded')

  const { chips, onRemove } = useFilterChips();
  const hasActiveFilters = chips.length > 0 || filters.searchQuery.trim() !== '';

  const filteredUsers = useMemo(
    () => (hasActiveFilters ? filterUsers(users, skills, categories, filters) : users),
    [users, skills, filters, hasActiveFilters, categories],
  );

  const sections = useMemo(() => {
    if (hasActiveFilters) return null;

    const cards = buildCatalogCards(users, skills, cities, categories)

    return buildCatalogSections(cards)
  }, [users, skills, cities, categories, hasActiveFilters])

  const filteredCards = useMemo(() => {
    if (!hasActiveFilters) return [];
    return buildCatalogCards(filteredUsers, skills, cities, categories);
  }, [filteredUsers, skills, cities, categories, hasActiveFilters]);


  if (hasError) {
    return <p role="alert">Не удалось загрузить каталог</p>
  }

  if (!isReady) {
    return <p role="status">Загрузка каталога...</p>
  }

  const renderCards = (cards: CatalogCard[]) =>
    cards.map((card) => (
      <UserCard
        key={card.userId}
        avatarUrl={card.avatarUrl}
        name={card.name}
        subtitle={card.subtitle}
        teachTag={card.teachTag}
        learnTags={card.learnTags}
        likesCount={card.likesCount}
        isLiked={false}
        onLikeClick={() => {}}
        onDetailsClick={() => navigate(generatePath(ROUTES.SKILL, { id: card.skillId }))}
      />
    ))

  return (
    <div className={styles.catalog}>
      <FiltersBar />

      {hasActiveFilters ? (
        <div className={styles.results}>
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

          {filteredCards.length === 0 ? (
            <p className={styles.empty}>Ничего не найдено</p>
          ) : (
            <CardsSection title={`Подходящие предложения: ${filteredCards.length}`}>
              {renderCards(filteredCards)}
            </CardsSection>
          )}
        </div>
      ) : (
        <CatalogSections
          sections={sections!}
          renderCards={renderCards}
        />
      )}
    </div>
  )
}
