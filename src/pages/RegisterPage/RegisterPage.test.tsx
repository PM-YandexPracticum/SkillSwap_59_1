import { configureStore } from '@reduxjs/toolkit'
import { render, screen, fireEvent } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usersReducer } from '@/entities/user'
import { categoriesReducer, skillsReducer } from '@/entities/skill'
import { authReducer } from '@/features/auth'
import { LOCAL_STORAGE_KEYS, ROUTES } from '@/shared/lib/constants'
import RegisterPage from './RegisterPage'

const stepOneData = {
  email: 'test@example.com',
  password: 'password123',
}

const stepTwoData = {
  name: 'Анна',
  birthDate: '1995-01-01',
  gender: 'женский',
  cityId: 'city_1',
  avatarUrl: null,
  wantsToLearn: [],
}

const stepThreeData = {
  title: 'Рисование',
  description: 'Научу рисовать',
  categoryId: 'category_1',
  subcategoryId: 'subcategory_1',
  images: ['/image.jpg'],
}

vi.mock('@/features/auth/ui/RegisterStepOne', () => ({
  RegisterStepOne: ({ onSubmit }: { onSubmit: (values: typeof stepOneData) => void }) => (
    <button onClick={() => onSubmit(stepOneData)}>Шаг 1</button>
  ),
}))

vi.mock('@/features/auth/ui/RegisterStepTwo', () => ({
  RegisterStepTwo: ({ onSubmit }: { onSubmit: (values: typeof stepTwoData) => void }) => (
    <button onClick={() => onSubmit(stepTwoData)}>Шаг 2</button>
  ),
}))

vi.mock('@/features/auth/ui/RegisterStepThree', () => ({
  RegisterStepThree: ({ onSubmit }: { onSubmit: (values: typeof stepThreeData) => void }) => (
    <button onClick={() => onSubmit(stepThreeData)}>Шаг 3</button>
  ),
}))

vi.mock('@/features/auth/ui/OfferPreviewModal', () => ({
  OfferPreviewModal: ({
    isOpen,
    onDone,
    error,
  }: {
    isOpen: boolean
    onDone: () => void
    error?: string | null
  }) =>
    isOpen ? (
      <>
        <button onClick={onDone}>Готово</button>
        {error && <p role="alert">{error}</p>}
      </>
    ) : null,
}))

function renderRegisterPage(from?: string) {
  const store = configureStore({
    reducer: {
      users: usersReducer,
      skills: skillsReducer,
      categories: categoriesReducer,
      auth: authReducer,
    },
  })

  render(
    <Provider store={store}>
      <MemoryRouter
        initialEntries={[
          {
            pathname: ROUTES.REGISTER,
            state: from ? { from } : null,
          },
        ]}
      >
        <Routes>
          <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
          <Route path={ROUTES.HOME} element={<h1>Каталог</h1>} />
          <Route path={ROUTES.SKILL} element={<h1>Страница навыка</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )

  fireEvent.click(screen.getByText('Шаг 1'))
  fireEvent.click(screen.getByText('Шаг 2'))
  fireEvent.click(screen.getByText('Шаг 3'))

  return store
}

function failStorageWrite(keyToFail: string) {
  const originalSetItem = Storage.prototype.setItem

  return vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
    this: Storage,
    key,
    value,
  ) {
    if (key === keyToFail) {
      throw new Error('Ошибка localStorage')
    }

    originalSetItem.call(this, key, value)
  })
}

describe('RegisterPage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('сохраняет пользователя и навык, выполняет вход и редирект', async () => {
    const store = renderRegisterPage()

    fireEvent.click(screen.getByText('Готово'))

    expect(await screen.findByText('Каталог')).toBeInTheDocument()

    const state = store.getState()
    const user = state.users.items[0]
    const skill = state.skills.items[0]

    expect(state.users.items).toHaveLength(1)
    expect(state.skills.items).toHaveLength(1)

    expect(user).toMatchObject({
      ...stepOneData,
      ...stepTwoData,
    })

    expect(skill).toMatchObject({
      ...stepThreeData,
      authorId: user.id,
      type: 'teach',
      tags: [],
    })

    expect(state.auth.user?.id).toBe(user.id)

    expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS)!)).toEqual([user])

    expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_SKILLS)!)).toEqual([skill])

    expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_USER)!)).toEqual(state.auth.user)
  })

  it('возвращает пользователя на исходную страницу навыка', async () => {
    const store = renderRegisterPage('/skill/skill_1')

    fireEvent.click(screen.getByText('Готово'))

    expect(await screen.findByText('Страница навыка')).toBeInTheDocument()

    expect(screen.queryByText('Каталог')).not.toBeInTheDocument()
    expect(store.getState().auth.user).not.toBeNull()
  })

  it('показывает ошибку при невозможности сохранить пользователя', async () => {
    const store = renderRegisterPage()

    failStorageWrite(LOCAL_STORAGE_KEYS.REGISTERED_USERS)

    fireEvent.click(screen.getByText('Готово'))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не удалось сохранить пользователя. Попробуйте ещё раз.',
    )

    const state = store.getState()

    expect(state.users.items).toHaveLength(0)
    expect(state.skills.items).toHaveLength(0)
    expect(state.auth.user).toBeNull()

    expect(screen.queryByText('Каталог')).not.toBeInTheDocument()
    expect(screen.getByText('Готово')).toBeInTheDocument()
  })

  it('повторяет регистрацию после ошибки сохранения пользователя', async () => {
    const store = renderRegisterPage()
    const storageSpy = failStorageWrite(LOCAL_STORAGE_KEYS.REGISTERED_USERS)

    fireEvent.click(screen.getByText('Готово'))

    expect(await screen.findByRole('alert')).toBeInTheDocument()

    storageSpy.mockRestore()

    fireEvent.click(screen.getByText('Готово'))

    expect(await screen.findByText('Каталог')).toBeInTheDocument()

    const state = store.getState()

    expect(state.users.items).toHaveLength(1)
    expect(state.skills.items).toHaveLength(1)

    expect(state.users.items[0]).toMatchObject({
      ...stepOneData,
      ...stepTwoData,
    })

    expect(state.skills.items[0]).toMatchObject(stepThreeData)
    expect(state.auth.user?.id).toBe(state.users.items[0].id)
  })

  it('сохраняет пользователя при ошибке сохранения навыка', async () => {
    const store = renderRegisterPage()

    failStorageWrite(LOCAL_STORAGE_KEYS.REGISTERED_SKILLS)

    fireEvent.click(screen.getByText('Готово'))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Аккаунт создан, но не удалось сохранить навык. Попробуйте ещё раз.',
    )

    const state = store.getState()

    expect(state.users.items).toHaveLength(1)
    expect(state.skills.items).toHaveLength(0)
    expect(state.auth.user).toBeNull()

    expect(screen.queryByText('Каталог')).not.toBeInTheDocument()
    expect(screen.getByText('Готово')).toBeInTheDocument()
  })

  it('повторно сохраняет навык без создания второго пользователя', async () => {
    const store = renderRegisterPage()
    const storageSpy = failStorageWrite(LOCAL_STORAGE_KEYS.REGISTERED_SKILLS)

    fireEvent.click(screen.getByText('Готово'))

    expect(await screen.findByRole('alert')).toBeInTheDocument()

    const savedUser = store.getState().users.items[0]

    storageSpy.mockRestore()

    fireEvent.click(screen.getByText('Готово'))

    expect(await screen.findByText('Каталог')).toBeInTheDocument()

    const state = store.getState()

    expect(state.users.items).toEqual([savedUser])
    expect(state.skills.items).toHaveLength(1)

    expect(state.skills.items[0]).toMatchObject({
      ...stepThreeData,
      authorId: savedUser.id,
      type: 'teach',
      tags: [],
    })

    expect(state.auth.user?.id).toBe(savedUser.id)

    expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS)!)).toEqual([
      savedUser,
    ])

    expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_SKILLS)!)).toEqual(
      state.skills.items,
    )
  })

  it('повторяет автовход без дублирования пользователя и навыка', async () => {
    const store = renderRegisterPage()
    const storageSpy = failStorageWrite(LOCAL_STORAGE_KEYS.AUTH_USER)

    fireEvent.click(screen.getByText('Готово'))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Предложение сохранено, но не удалось войти. Попробуйте ещё раз.',
    )

    const savedUser = store.getState().users.items[0]
    const savedSkill = store.getState().skills.items[0]

    expect(store.getState().users.items).toHaveLength(1)
    expect(store.getState().skills.items).toHaveLength(1)
    expect(store.getState().auth.user).toBeNull()

    storageSpy.mockRestore()

    fireEvent.click(screen.getByText('Готово'))

    expect(await screen.findByText('Каталог')).toBeInTheDocument()

    const state = store.getState()

    expect(state.users.items).toEqual([savedUser])
    expect(state.skills.items).toEqual([savedSkill])
    expect(state.auth.user?.id).toBe(savedUser.id)
  })

  it('не создаёт дубликаты при повторном нажатии на Готово', async () => {
    const store = renderRegisterPage()
    const doneButton = screen.getByText('Готово')

    fireEvent.click(doneButton)
    fireEvent.click(doneButton)

    expect(await screen.findByText('Каталог')).toBeInTheDocument()

    const state = store.getState()

    expect(state.users.items).toHaveLength(1)
    expect(state.skills.items).toHaveLength(1)

    expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_USERS)!)).toHaveLength(1)

    expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.REGISTERED_SKILLS)!)).toHaveLength(1)

    expect(state.auth.user?.id).toBe(state.users.items[0].id)
  })
})
