
import { configureStore } from '@reduxjs/toolkit'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchSkills } from '@/api/skills'
import type { Skill } from './types'
import skillsReducer, {
  loadSkills,
  selectSkillById,
  selectSkillByAuthorId,
  selectSkills,
  selectSkillsError,
  selectSkillsStatus,
} from './skillsSlice'

vi.mock('@/api/skills')

const mockedFetchSkills = vi.mocked(fetchSkills)

const skills: Skill[] = [
  {
    id: 'skill_1',
    title: 'Игра на барабанах',
    description: 'Обучение игре на барабанах',
    type: 'teach',
    categoryId: 'category_creativity',
    subcategoryId: 'subcategory_music-and-sound',
    tags: [],
    images: [],
    authorId: 'user_20',
    createdAt: '2026-10-15T14:30:00.000Z',
  },
  {
    id: 'skill_2',
    title: 'Акустическая гитара с нуля',
    description: 'Обучение игре на гитаре',
    type: 'teach',
    categoryId: 'category_creativity',
    subcategoryId: 'subcategory_music-and-sound',
    tags: [],
    images: [],
    authorId: 'user_11',
    createdAt: '2026-10-16T09:15:00.000Z',
  },
]

function createTestStore() {
  return configureStore({ reducer: { skills: skillsReducer } })
}

function createDeferred<T>() {
  let resolve: (value: T) => void = () => {}
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

describe('skillsSlice', () => {
  beforeEach(() => {
    mockedFetchSkills.mockReset()
  })

  it('создаёт начальное состояние', () => {
    const store = createTestStore()
    const state = store.getState()

    expect(state.skills).toEqual({ items: [], status: 'idle', error: null })
    expect(selectSkills(state)).toEqual([])
    expect(selectSkillsStatus(state)).toBe('idle')
    expect(selectSkillsError(state)).toBeNull()
  })

  it('переходит в loading, пока запрос выполняется', async () => {
    const deferred = createDeferred<Skill[]>()
    mockedFetchSkills.mockReturnValue(deferred.promise)

    const store = createTestStore()
    const request = store.dispatch(loadSkills())

    expect(selectSkillsStatus(store.getState())).toBe('loading')
    expect(selectSkillsError(store.getState())).toBeNull()

    deferred.resolve(skills)
    await request
  })

  it('сохраняет список и статус succeeded после успешной загрузки', async () => {
    mockedFetchSkills.mockResolvedValue(skills)

    const store = createTestStore()
    await store.dispatch(loadSkills())
    const state = store.getState()

    expect(mockedFetchSkills).toHaveBeenCalledTimes(1)
    expect(selectSkills(state)).toEqual(skills)
    expect(selectSkillsStatus(state)).toBe('succeeded')
    expect(selectSkillsError(state)).toBeNull()
  })

  it('сохраняет ошибку и статус failed, если запрос упал', async () => {
    mockedFetchSkills.mockRejectedValue(new Error('Network error'))

    const store = createTestStore()
    await store.dispatch(loadSkills())
    const state = store.getState()

    expect(selectSkillsStatus(state)).toBe('failed')
    expect(selectSkills(state)).toEqual([])
    expect(selectSkillsError(state)).toBe('Network error')
  })

  it('подставляет понятный текст для неизвестной ошибки', async () => {
    mockedFetchSkills.mockRejectedValue('unexpected')

    const store = createTestStore()
    await store.dispatch(loadSkills())
    const state = store.getState()

    expect(selectSkillsStatus(state)).toBe('failed')
    expect(selectSkillsError(state)).toBe('Не удалось загрузить навыки')
  })

  it('находит навык по id и возвращает undefined для неизвестного id', async () => {
    mockedFetchSkills.mockResolvedValue(skills)

    const store = createTestStore()
    await store.dispatch(loadSkills())
    const state = store.getState()

    expect(selectSkillById(state, 'skill_2')).toEqual(skills[1])
    expect(selectSkillById(state, 'skill_404')).toBeUndefined()
  })

  it('находит навык по authorId и возвращает undefined для неизвестного автора', async () => {
    mockedFetchSkills.mockResolvedValue(skills)

    const store = createTestStore()
    await store.dispatch(loadSkills())
    const state = store.getState()

    expect(selectSkillByAuthorId(state, 'user_11')).toEqual(skills[1])
    expect(selectSkillByAuthorId(state, 'user_404')).toBeUndefined()
  })
})
