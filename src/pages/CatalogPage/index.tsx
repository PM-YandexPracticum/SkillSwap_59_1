import { useEffect, useMemo } from 'react'
import { generatePath, useNavigate } from 'react-router-dom'

import { loadCities, selectCities, selectCitiesStatus } from '@/entities/city'
import {
  loadCategories,
  loadSkills,
  selectCategories,
  selectCategoriesStatus,
  selectSkills,
  selectSkillsStatus,
} from '@/entities/skill'
import { loadUsers, selectUsers, selectUsersStatus, UserCard } from '@/entities/user'
import {
  resetFilters,
  selectActiveFiltersCount,
  selectFilters,
  setCityIds,
  setGender,
  setSkillType,
} from '@/features/filters'
import { ROUTES } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { CardsSection } from '@/widgets/CardsSection'
import { FiltersBar } from '@/widgets/FiltersBar'
import type { FilterOption, GenderFilterValue, TypeFilterValue } from '@/widgets/FiltersBar'

import { buildCatalogCards, buildCatalogSections } from './model/catalog'
import type { CatalogCard } from './model/catalog'

import styles from './CatalogPage.module.css'

const typeOptions: FilterOption<TypeFilterValue>[] = [
  { value: 'all', label: 'Всё' },
  { value: 'learn', label: 'Хочу научиться' },
  { value: 'teach', label: 'Могу научить' },
]

const genderOptions: FilterOption<GenderFilterValue>[] = [
  { value: 'all', label: 'Не имеет значения' },
  { value: 'мужской', label: 'Мужской' },
  { value: 'женский', label: 'Женский' },
]

export default function CatalogPage() {
  const dispatch = useAppDispatch()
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
  const activeFiltersCount = useAppSelector(selectActiveFiltersCount)

  useEffect(() => {
    if (usersStatus === 'idle') {
      void dispatch(loadUsers())
    }

    if (skillsStatus === 'idle') {
      void dispatch(loadSkills())
    }

    if (citiesStatus === 'idle') {
      void dispatch(loadCities())
    }

    if (categoriesStatus === 'idle') {
      void dispatch(loadCategories())
    }
  }, [dispatch, usersStatus, skillsStatus, citiesStatus, categoriesStatus])

  const statuses = [usersStatus, skillsStatus, citiesStatus, categoriesStatus]

  const hasError = statuses.some((status) => status === 'failed')
  const isReady = statuses.every((status) => status === 'succeeded')

  const sections = useMemo(() => {
    const cards = buildCatalogCards(users, skills, cities, categories)

    return buildCatalogSections(cards)
  }, [users, skills, cities, categories])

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
      <FiltersBar
        typeOptions={typeOptions}
        genderOptions={genderOptions}
        cityOptions={cities}
        selectedType={filters.skillType}
        selectedGender={filters.gender}
        selectedCities={filters.cityIds}
        activeFiltersCount={activeFiltersCount}
        onTypeChange={(value) => dispatch(setSkillType(value))}
        onGenderChange={(value) => {
          // Redux не предусматривает отдельный фильтр «не указан».
          dispatch(setGender(value === 'не указан' ? 'all' : value))
        }}
        onCitiesChange={(value) => dispatch(setCityIds(value))}
        onReset={() => dispatch(resetFilters())}
      />

      <div className={styles.sections}>
        <CardsSection
          title="Популярное"
          action={
            <Button
              label="Смотреть все"
              mode="link"
              iconName="right"
              iconPosition="right"
              onClick={() => {}}
            />
          }
        >
          {renderCards(sections.popular)}
        </CardsSection>

        <CardsSection
          title="Новое"
          action={
            <Button
              label="Смотреть все"
              mode="link"
              iconName="right"
              iconPosition="right"
              onClick={() => {}}
            />
          }
        >
          {renderCards(sections.newest)}
        </CardsSection>

        <CardsSection title="Рекомендуем">{renderCards(sections.recommended)}</CardsSection>
      </div>
    </div>
  )
}
