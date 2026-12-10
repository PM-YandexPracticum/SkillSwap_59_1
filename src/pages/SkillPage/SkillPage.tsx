import { generatePath, useNavigate, useParams, useLocation } from 'react-router-dom'
import { useState } from 'react'

import { selectCities, selectCitiesStatus } from '@/entities/city'
import {
  selectCategories,
  selectCategoriesStatus,
  selectSkillById,
  selectSkills,
  selectSkillsStatus,
  SkillCard,
} from '@/entities/skill'
import { selectUserById, selectUsers, selectUsersStatus, UserCard } from '@/entities/user'

import { toggleLike, favoritesSelector } from '@/features/favorites'
import { selectAuthUser } from '@/features/auth'
import { proposeExchange, selectIsExchangeProposed } from '@/features/notifications'

import { ROUTES } from '@/shared/lib/constants'
import { calcAge } from '@/shared/lib/helpers'
import { CardSlider } from '@/shared/ui/CardSlider'
import { InfoModal } from '@/shared/ui/InfoModal'
import { Icon } from '@/shared/ui/Icon'

import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { CardsSection } from '@/widgets/CardsSection'
import { Button } from '@/shared/ui/Button'

import styles from './SkillPage.module.css'
import cn from 'classnames'

export default function SkillPage() {
  const dispatch = useAppDispatch()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const [isInfoOpen, setIsInfoOpen] = useState(false)

  const skill = useAppSelector((state) => (id ? selectSkillById(state, id) : undefined))

  const author = useAppSelector((state) =>
    skill ? selectUserById(state, skill.authorId) : undefined,
  )
  const currentUser = useAppSelector(selectAuthUser)
  const favoriteIds = useAppSelector((state) => favoritesSelector(state, currentUser?.id ?? null))
  const isLiked = (userId: string) => favoriteIds.includes(userId)

  const skills = useAppSelector(selectSkills)
  const users = useAppSelector(selectUsers)
  const cities = useAppSelector(selectCities)
  const categories = useAppSelector(selectCategories)

  const skillsStatus = useAppSelector(selectSkillsStatus)
  const usersStatus = useAppSelector(selectUsersStatus)
  const citiesStatus = useAppSelector(selectCitiesStatus)
  const categoriesStatus = useAppSelector(selectCategoriesStatus)

  const isExchangeRequested = useAppSelector((state) =>
    selectIsExchangeProposed(state, currentUser?.id ?? '', skill?.id ?? ''),
  )

  const statuses = [skillsStatus, usersStatus, citiesStatus, categoriesStatus]

  const city = cities.find((item) => item.id === author?.cityId)

  const category = categories.find((item) => item.id === skill?.categoryId)

  const tags = categories.flatMap((category) =>
    category.subcategories.map((subcategory) => ({
      id: subcategory.id,
      label: subcategory.name,
      color: category.color,
    })),
  )

  const teachTag = tags.find((tag) => tag.id === skill?.subcategoryId)

  const learnTags = tags.filter((tag) => author?.wantsToLearn.includes(tag.id))

  const relatedSkills = skill
    ? skills
        .filter(
          (item) =>
            item.id !== skill.id &&
            item.authorId !== skill.authorId &&
            item.type === 'teach' &&
            item.categoryId === skill.categoryId,
        )
        .sort(
          (a, b) =>
            Number(b.subcategoryId === skill.subcategoryId) -
            Number(a.subcategoryId === skill.subcategoryId),
        )
        .slice(0, 8)
    : []

  if (statuses.some((status) => status === 'failed')) {
    return <p role="alert">Не удалось загрузить данные навыка</p>
  }

  if (!statuses.every((status) => status === 'succeeded')) {
    return <p role="status">Загрузка навыка...</p>
  }

  if (!skill) {
    return <p>Навык не найден</p>
  }

  if (!author) {
    return <p>Автор навыка не найден</p>
  }

  if (!city || !teachTag || !category) {
    return <p>Не удалось подготовить данные страницы</p>
  }

  const handleClickExchange = async () => {
    if (!currentUser) {
      navigate(ROUTES.LOGIN, { state: { from: location.pathname } })
      return
    }

    const result = await dispatch(
      proposeExchange({
        fromUserId: currentUser.id,
        skillId: skill.id,
        skillTitle: skill.title,
        recipientId: skill.authorId,
      }),
    )

    if (proposeExchange.fulfilled.match(result)) {
      setIsInfoOpen(true)
    }
  }

  return (
    <div className={styles.page}>
      {/* Основная часть страницы */}
      <div className={styles.content}>
        <div className={styles.authorCard}>
          <UserCard
            variant="skill"
            avatarUrl={author.avatarUrl}
            name={author.name}
            subtitle={`${city.name}, ${calcAge(author.birthDate)}`}
            description={author.about}
            teachTag={{ ...teachTag, label: skill.title }}
            learnTags={learnTags}
            likesCount={author.likesCount}
            isLiked={false}
            showLikeButton={false}
            showDetailsButton={false}
            onLikeClick={() => {}}
            onDetailsClick={() => {}}
          />
        </div>

        <div>
          <h1 className={styles.visuallyHidden}>{skill.title}</h1>

          <SkillCard
            title={skill.title}
            description={skill.description}
            images={skill.images}
            categoryName={category.name}
            subcategoryName={teachTag.label}
            mainActions={
              <Button
                className={cn(
                  styles.exchangeButton,
                  currentUser?.id === skill.authorId && styles.visuallyHidden,
                )}
                label={isExchangeRequested ? 'Обмен предложен' : 'Предложить обмен'}
                iconPosition="left"
                iconName={isExchangeRequested ? 'clock' : undefined}
                mode={isExchangeRequested ? 'secondary' : 'primary'}
                onClick={handleClickExchange}
                isDisabled={isExchangeRequested ? true : false}
              />
            }
            additionalActions={
              <>
                <Button
                  className={styles.iconButton}
                  label="Лайк"
                  mode="icon"
                  iconName={isLiked(author.id) ? 'heart-filled' : 'heart'}
                  isLabelHidden
                  onClick={() => {
                    if (!currentUser) {
                      navigate(ROUTES.LOGIN, { state: { from: location.pathname } })
                      return
                    }
                    dispatch(toggleLike({ currentUserId: currentUser.id, userId: author.id }))
                  }}
                />
                <Button
                  className={styles.iconButton}
                  label="Поделиться"
                  mode="icon"
                  iconName="share"
                  isLabelHidden
                  onClick={() => {}}
                />
                <Button
                  className={styles.iconButton}
                  label="Больше"
                  mode="icon"
                  iconName="more-square"
                  isLabelHidden
                  onClick={() => {}}
                />
              </>
            }
          />
          <InfoModal
            isOpen={isInfoOpen}
            onClose={() => {
              setIsInfoOpen(false)
            }}
            icon={<Icon name="bell-large" />}
            title={`Вы предложили обмен пользователю: ${author.name}`}
            text="Теперь дождитесь подтверждения. Вам придёт уведомление"
          />
        </div>
      </div>

      {/* Похожие предложения */}
      {relatedSkills.length > 0 && (
        <div className={styles.recommendations}>
          <CardsSection title="Похожие предложения">
            <CardSlider>
              {relatedSkills.map((relatedSkill) => {
                const relatedAuthor = users.find((user) => user.id === relatedSkill.authorId)

                const relatedCity = cities.find((city) => city.id === relatedAuthor?.cityId)

                const relatedTeachTag = tags.find((tag) => tag.id === relatedSkill.subcategoryId)

                if (!relatedAuthor || !relatedCity || !relatedTeachTag) {
                  return null
                }

                return (
                  <div className={styles.relatedCard} key={relatedSkill.id}>
                    <UserCard
                      variant="catalog"
                      avatarUrl={relatedAuthor.avatarUrl}
                      name={relatedAuthor.name}
                      subtitle={`${relatedCity.name}, ${calcAge(relatedAuthor.birthDate)}`}
                      teachTag={{ ...relatedTeachTag, label: relatedSkill.title }}
                      learnTags={tags.filter((tag) => relatedAuthor.wantsToLearn.includes(tag.id))}
                      likesCount={relatedAuthor.likesCount + +isLiked(relatedAuthor.id)}
                      isLiked={isLiked(relatedAuthor.id)}
                      onLikeClick={() => {
                        if (!currentUser) {
                          navigate(ROUTES.LOGIN, { state: { from: location.pathname } })
                          return
                        }
                        dispatch(
                          toggleLike({ currentUserId: currentUser.id, userId: relatedAuthor.id }),
                        )
                      }}
                      onDetailsClick={() =>
                        navigate(
                          generatePath(ROUTES.SKILL, {
                            id: relatedSkill.id,
                          }),
                        )
                      }
                    />
                  </div>
                )
              })}
            </CardSlider>
          </CardsSection>
        </div>
      )}
    </div>
  )
}
