import { describe, expect, it, vi } from 'vitest'

import type { User } from './types'
import { buildUserCards, getUserSubtitle } from './buildUserCards'

const cities = [
  {
    id: 'city_1',
    name: 'Москва',
  },
]

const categories = [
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

const skills = [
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

describe('buildUserCards', () => {
  it('формирует карточку пользователя из связанных сущностей', () => {
    vi.useFakeTimers()

    try {
      vi.setSystemTime(new Date(2026, 10, 27, 12))

      const result = buildUserCards(users, skills, cities, categories)

      expect(result).toEqual([
        {
          userId: 'user_1',
          skillId: 'skill_1',
          avatarUrl: '/images/avatars/user_1.jpg',
          name: 'Олег',
          subtitle: 'Москва, 30 лет',
          teachTag: {
            id: 'subcategory_1',
            label: 'Основы фотографии',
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
          isExchangeProposed: false,
        },
      ])
    } finally {
      vi.useRealTimers()
    }
  })

  it('передаёт состояние предложенного обмена для нужного навыка', () => {
    const proposedSkillIds = new Set(['skill_1'])

    const result = buildUserCards(
      users,
      skills,
      cities,
      categories,
      proposedSkillIds,
    )

    expect(result).toHaveLength(1)
    expect(result[0].isExchangeProposed).toBe(true)
  })

  it('пропускает пользователя без навыка обучения', () => {
    expect(buildUserCards(users, [], cities, categories)).toEqual([])
  })

  it('пропускает пользователя, если его город не найден', () => {
    expect(buildUserCards(users, skills, [], categories)).toEqual([])
  })

  it('пропускает пользователя, если подкатегория навыка не найдена', () => {
    expect(buildUserCards(users, skills, cities, [])).toEqual([])
  })

  it('игнорирует неизвестные идентификаторы желаемых навыков', () => {
    const modifiedUsers = users.map((user) => ({
      ...user,
      wantsToLearn: ['subcategory_2', 'unknown_subcategory'],
    }))

    const result = buildUserCards(modifiedUsers, skills, cities, categories)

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
    const learnSkills = skills.map((skill) => ({
      ...skill,
      type: 'learn',
    }))

    expect(buildUserCards(users, learnSkills, cities, categories)).toEqual([])
  })

  it('возвращает пустой массив при отсутствии пользователей', () => {
    expect(buildUserCards([], skills, cities, categories)).toEqual([])
  })
})
