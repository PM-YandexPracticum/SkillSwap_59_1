import { calcAge } from '@/shared/lib/helpers'

import type { UserCardProps } from '../ui/UserCard'
import type { User } from './types'

export type UserCardData = Omit<UserCardProps, 'isLiked' | 'onLikeClick' | 'onDetailsClick'> & {
  userId: string
  skillId: string
  createdAt: string
}

// только поля, нужные для сборки, чтобы не импортировать другие сущности
type CardSkill = {
  id: string
  title: string
  authorId: string
  type: string
  subcategoryId: string
}
type CardCity = { id: string; name: string }
type CardCategory = {
  color: string
  subcategories: { id: string; name: string }[]
}

type CardTag = UserCardProps['teachTag']

export function getUserSubtitle(city: string, birthDate: string): string {
  return `${city}, ${calcAge(birthDate)}`
}

export function buildUserCards(
  users: User[],
  skills: CardSkill[],
  cities: CardCity[],
  categories: CardCategory[],
  proposedSkillIds: ReadonlySet<string> = new Set(),
): UserCardData[] {
  const cards: UserCardData[] = []
  const citiesById = new Map(cities.map((city) => [city.id, city.name]))
  const tagsById = new Map<string, CardTag>()

  // Собираем теги подкатегорий с цветами их категорий.
  for (const category of categories) {
    for (const subcategory of category.subcategories) {
      tagsById.set(subcategory.id, {
        id: subcategory.id,
        label: subcategory.name,
        color: category.color,
      })
    }
  }

  for (const user of users) {
    const skill = skills.find((item) => item.authorId === user.id && item.type === 'teach')

    const city = citiesById.get(user.cityId)

    // Без города и навыка не получится собрать полноценную карточку.
    if (!skill || !city) {
      continue
    }

    const teachTag = tagsById.get(skill.subcategoryId)

    if (!teachTag) {
      continue
    }

    const learnTags: CardTag[] = []

    for (const id of user.wantsToLearn) {
      const tag = tagsById.get(id)

      if (tag) {
        learnTags.push(tag)
      }
    }

    cards.push({
      userId: user.id,
      skillId: skill.id,
      avatarUrl: user.avatarUrl,
      name: user.name,
      subtitle: getUserSubtitle(city, user.birthDate),
      teachTag: {
        ...teachTag,
        label: skill.title,
      },
      learnTags,
      likesCount: user.likesCount,
      createdAt: user.createdAt,
      isExchangeProposed: proposedSkillIds.has(skill.id),
    })
  }

  return cards
}
