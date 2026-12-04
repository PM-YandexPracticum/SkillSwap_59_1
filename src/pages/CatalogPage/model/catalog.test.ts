import { describe, expect, it } from 'vitest'
import type { UserCardData } from '@/entities/user'
import {
  getPopularCards,
  getNewCards,
  getRecommendedCards,
  buildCatalogSections,
} from './catalog'

function createCard(id: string, likesCount: number, createdAt: string): UserCardData {
  return {
    userId: id,
    skillId: `skill_${id}`,
    avatarUrl: null,
    name: `Пользователь ${id}`,
    subtitle: 'Москва, 30 лет',
    teachTag: {
      id: 'subcategory_1',
      label: 'Фотография',
      color: '#F7E7F2',
    },
    learnTags: [],
    likesCount,
    createdAt,
  }
}

describe('getPopularCards', () => {
  it('возвращает всех пользователей по убыванию количества лайков', () => {
    const cards = [
      createCard('1', 10, '2026-01-01'),
      createCard('2', 50, '2026-01-02'),
      createCard('3', 20, '2026-01-03'),
      createCard('4', 100, '2026-01-04'),
    ]

    const result = getPopularCards(cards)

    expect(result.map((card) => card.userId)).toEqual(['4', '2', '3', '1'])
  })

  it('не изменяет исходный массив', () => {
    const cards = [createCard('1', 10, '2026-01-01'), createCard('2', 50, '2026-01-02')]

    const original = [...cards]

    getPopularCards(cards)

    expect(cards).toEqual(original)
  })

  it('возвращает пустой массив при отсутствии карточек', () => {
    expect(getPopularCards([])).toEqual([])
  })
})

describe('getNewCards', () => {
  it('возвращает всех пользователей по дате регистрации', () => {
    const cards = [
      createCard('1', 100, '2026-01-02'),
      createCard('2', 10, '2026-01-04'),
      createCard('3', 50, '2026-01-01'),
      createCard('4', 20, '2026-01-03'),
    ]

    const result = getNewCards(cards)

    expect(result.map((card) => card.userId)).toEqual(['2', '4', '1', '3'])
  })

  it('не изменяет исходный массив', () => {
    const cards = [createCard('1', 10, '2026-01-01'), createCard('2', 50, '2026-01-02')]

    const original = [...cards]

    getNewCards(cards)

    expect(cards).toEqual(original)
  })

  it('возвращает пустой массив при отсутствии карточек', () => {
    expect(getNewCards([])).toEqual([])
  })
})

describe('getRecommendedCards', () => {
  it('возвращает все уникальные карточки из исходного массива', () => {
    const cards = Array.from({ length: 15 }, (_, index) =>
      createCard(String(index + 1), index, '2026-01-01'),
    )

    const result = getRecommendedCards(cards)

    expect(result).toHaveLength(15)
    expect(new Set(result.map((card) => card.userId)).size).toBe(15)

    result.forEach((card) => {
      expect(cards).toContain(card)
    })
  })

  it('возвращает все карточки из небольшого массива', () => {
    const cards = [createCard('1', 10, '2026-01-01'), createCard('2', 50, '2026-01-02')]

    const result = getRecommendedCards(cards)

    expect(result).toHaveLength(2)
    expect(result).toEqual(expect.arrayContaining(cards))
  })

  it('не изменяет исходный массив', () => {
    const cards = Array.from({ length: 15 }, (_, index) =>
      createCard(String(index + 1), index, '2026-01-01'),
    )

    const original = [...cards]

    getRecommendedCards(cards)

    expect(cards).toEqual(original)
  })

  it('возвращает пустой массив при отсутствии карточек', () => {
    expect(getRecommendedCards([])).toEqual([])
  })
})

describe('buildCatalogSections', () => {
  it('формирует три подборки с необходимым количеством карточек', () => {
    const cards = Array.from({ length: 15 }, (_, index) =>
      createCard(String(index + 1), index, `2026-01-${String(index + 1).padStart(2, '0')}`),
    )

    const result = buildCatalogSections(cards)

    expect(result.popular).toHaveLength(15)
    expect(result.newest).toHaveLength(15)
    expect(result.recommended).toHaveLength(15)

    expect(result.popular).toEqual(getPopularCards(cards))
    expect(result.newest).toEqual(getNewCards(cards))
  })

  it('возвращает пустые подборки при отсутствии карточек', () => {
    expect(buildCatalogSections([])).toEqual({
      popular: [],
      newest: [],
      recommended: [],
    })
  })
})