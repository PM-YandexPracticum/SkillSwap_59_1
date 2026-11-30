import type { City } from '@/entities/city'
import type { Category, Skill } from '@/entities/skill'
import type { User, UserCardProps } from '@/entities/user'
import { calcAge } from '@/shared/lib/helpers'

export type CatalogCard = Omit<UserCardProps, 'isLiked' | 'onLikeClick' | 'onDetailsClick'> & {
  userId: string
  skillId: string
  createdAt: string
}

type CatalogTag = UserCardProps['teachTag']

export function getUserSubtitle(city: string, birthDate: string): string {
  return `${city}, ${calcAge(birthDate)}`
}

export function buildCatalogCards(
  users: User[],
  skills: Skill[],
  cities: City[],
  categories: Category[],
): CatalogCard[] {
  const cards: CatalogCard[] = []
  const citiesById = new Map(cities.map((city) => [city.id, city.name]))
  const tagsById = new Map<string, CatalogTag>()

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

    const learnTags: CatalogTag[] = []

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
      teachTag,
      learnTags,
      likesCount: user.likesCount,
      createdAt: user.createdAt,
    })
  }

  return cards
}

export function getPopularCards(cards: CatalogCard[]): CatalogCard[] {
  return [...cards].sort((a, b) => b.likesCount - a.likesCount).slice(0, 3)
}

export function getNewCards(cards: CatalogCard[]): CatalogCard[] {
  return [...cards]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3)
}

export function getRecommendedCards(cards: CatalogCard[]): CatalogCard[] {
  const shuffled = [...cards]

  // Перемешиваем копию массива, чтобы не менять исходный список.
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))

    const temp = shuffled[i]
    shuffled[i] = shuffled[j]
    shuffled[j] = temp
  }

  return shuffled.slice(0, 9)
}

export function buildCatalogSections(cards: CatalogCard[]) {
  return {
    popular: getPopularCards(cards),
    newest: getNewCards(cards),
    recommended: getRecommendedCards(cards),
  }
}
