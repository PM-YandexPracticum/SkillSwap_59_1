import { describe, expect, it, vi } from 'vitest'
import type { City } from '@/entities/city'
import type { Category, Skill } from '@/entities/skill'
import type { User } from '@/entities/user'
import {
  getPopularCards,
  getNewCards,
  getRecommendedCards,
  getUserSubtitle,
  buildCatalogCards,
  buildCatalogSections,
  type CatalogCard,
} from './catalog'

function createCard(id: string, likesCount: number, createdAt: string): CatalogCard {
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
const cities: City[] = [
  {
    id: 'city_1',
    name: 'Москва',
  },
]

const categories: Category[] = [
  {
    id: 'category_1',
    name: 'Творчество',
    color: '#F7E7F2',
    icon: 'creativity',
    subcategories: [
      {
        id: 'subcategory_1',
        name: 'Фотография',
      },
    ],
  },
  {
    id: 'category_2',
    name: 'Иностранные языки',
    color: '#EEE7F7',
    icon: 'languages',
    subcategories: [
      {
        id: 'subcategory_2',
        name: 'Английский',
      },
    ],
  },
]

const users: User[] = [
  {
    id: 'user_1',
    name: 'Олег',
    email: 'test@example.com',
    password: 'test-password',
    birthDate: '1996-06-15',
    gender: 'мужской',
    cityId: 'city_1',
    avatarUrl: '/images/avatars/user_1.jpg',
    wantsToLearn: ['subcategory_2'],
    likesCount: 25,
    createdAt: '2026-01-01',
  },
]

const skills: Skill[] = [
  {
    id: 'skill_1',
    title: 'Основы фотографии',
    description: 'Обучение фотографии',
    type: 'teach',
    categoryId: 'category_1',
    subcategoryId: 'subcategory_1',
    tags: [],
    images: [],
    authorId: 'user_1',
    createdAt: '2026-01-02',
  },
]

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
describe('getUserSubtitle', () => {
  it.each([
    ['1996-06-15', 'Москва, 30 лет'],
    ['2005-06-15', 'Москва, 21 год'],
    ['2004-06-15', 'Москва, 22 года'],
    ['1996-12-15', 'Москва, 29 лет'],
  ])('формирует подзаголовок для даты рождения %s', (birthDate, expected) => {
    vi.useFakeTimers()

    try {
      vi.setSystemTime(new Date(2026, 10, 27, 12))

      expect(getUserSubtitle('Москва', birthDate)).toBe(expected)
    } finally {
      vi.useRealTimers()
    }
  })
})
describe('buildCatalogCards', () => {
  it('формирует карточку пользователя из связанных сущностей', () => {
    vi.useFakeTimers()

    try {
      vi.setSystemTime(new Date(2026, 10, 27, 12))

      const result = buildCatalogCards(users, skills, cities, categories)

      expect(result).toEqual([
        {
          userId: 'user_1',
          skillId: 'skill_1',
          avatarUrl: '/images/avatars/user_1.jpg',
          name: 'Олег',
          subtitle: 'Москва, 30 лет',
          teachTag: {
            id: 'subcategory_1',
            label: 'Фотография',
            color: '#F7E7F2',
          },
          learnTags: [
            {
              id: 'subcategory_2',
              label: 'Английский',
              color: '#EEE7F7',
            },
          ],
          likesCount: 25,
          createdAt: '2026-01-01',
        },
      ])
    } finally {
      vi.useRealTimers()
    }
  })

  it('пропускает пользователя без навыка обучения', () => {
    expect(buildCatalogCards(users, [], cities, categories)).toEqual([])
  })

  it('пропускает пользователя, если его город не найден', () => {
    expect(buildCatalogCards(users, skills, [], categories)).toEqual([])
  })

  it('пропускает пользователя, если подкатегория навыка не найдена', () => {
    expect(buildCatalogCards(users, skills, cities, [])).toEqual([])
  })

  it('игнорирует неизвестные идентификаторы желаемых навыков', () => {
    const modifiedUsers = users.map((user) => ({
      ...user,
      wantsToLearn: ['subcategory_2', 'unknown_subcategory'],
    }))

    const result = buildCatalogCards(modifiedUsers, skills, cities, categories)

    expect(result).toHaveLength(1)
    expect(result[0].learnTags).toEqual([
      {
        id: 'subcategory_2',
        label: 'Английский',
        color: '#EEE7F7',
      },
    ])
  })

  it('не использует навыки с типом learn для обучения', () => {
    const learnSkills: Skill[] = skills.map((skill) => ({
      ...skill,
      type: 'learn',
    }))

    expect(buildCatalogCards(users, learnSkills, cities, categories)).toEqual([])
  })

  it('возвращает пустой массив при отсутствии пользователей', () => {
    expect(buildCatalogCards([], skills, cities, categories)).toEqual([])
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
