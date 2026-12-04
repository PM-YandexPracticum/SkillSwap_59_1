import type { UserCardData } from '@/entities/user'

export function getPopularCards(cards: UserCardData[]): UserCardData[] {
  return [...cards].sort((a, b) => b.likesCount - a.likesCount)
}

export function getNewCards(cards: UserCardData[]): UserCardData[] {
  return [...cards]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function getRecommendedCards(cards: UserCardData[]): UserCardData[] {
  const shuffled = [...cards]

  // Перемешиваем копию массива, чтобы не менять исходный список.
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))

    const temp = shuffled[i]
    shuffled[i] = shuffled[j]
    shuffled[j] = temp
  }

  return shuffled
}

export function buildCatalogSections(cards: UserCardData[]) {
  return {
    popular: getPopularCards(cards),
    newest: getNewCards(cards),
    recommended: getRecommendedCards(cards),
  }
}