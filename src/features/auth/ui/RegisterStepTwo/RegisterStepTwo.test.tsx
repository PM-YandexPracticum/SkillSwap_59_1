import { configureStore } from '@reduxjs/toolkit'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { describe, expect, it, vi } from 'vitest'

import { citiesReducer, loadCities } from '@/entities/city'
import { categoriesReducer, loadCategories } from '@/entities/skill'

import {
  RegisterStepTwo,
  type RegisterStepTwoValues,
} from './RegisterStepTwo'

const emptyValues: RegisterStepTwoValues = {
  name: '',
  birthDate: '',
  gender: 'не указан',
  cityId: '',
  avatarUrl: null,
  wantsToLearn: [],
}

const categoryLabel =
  'Категория навыка, которому хотите научиться'

const subcategoryLabel =
  'Подкатегория навыка, которому хотите научиться'

function setup(
  defaultValues: RegisterStepTwoValues = emptyValues
) {
  const store = configureStore({
    reducer: {
      cities: citiesReducer,
      categories: categoriesReducer,
    },
  })

  store.dispatch(
    loadCities.fulfilled(
      [{ id: 'city_1', name: 'Москва' }],
      'test',
      undefined
    )
  )

  store.dispatch(
    loadCategories.fulfilled(
      [
        {
          id: 'category_1',
          name: 'Иностранные языки',
          color: '#E7F2F7',
          icon: 'globe',
          subcategories: [
            { id: 'sub_english', name: 'Английский' },
          ],
        },
      ],
      'test',
      undefined
    )
  )

  const onSubmit = vi.fn()
  const onBack = vi.fn()
  const user = userEvent.setup()

  render(
    <Provider store={store}>
      <RegisterStepTwo
        defaultValues={defaultValues}
        onSubmit={onSubmit}
        onBack={onBack}
      />
    </Provider>
  )

  return { user, onSubmit, onBack }
}

async function fillRequiredFields(
  user: ReturnType<typeof userEvent.setup>
) {
  await user.type(
    screen.getByLabelText('Имя'),
    'Анна'
  )

  await user.type(
    screen.getByLabelText('Дата рождения'),
    '15082000'
  )

  await user.click(
    screen.getByRole('button', { name: 'Выбрать' })
  )

  await user.type(
    screen.getByRole('combobox', { name: 'Город' }),
    'Мос'
  )

  await user.click(
    screen.getByRole('option', { name: 'Москва' })
  )
}

describe('Проверка работы RegisterStepTwo', () => {
  it('Показывает ошибки по заполнению обязательных полей при пустой форме', async () => {
    const { user, onSubmit } = setup()

    await user.click(
      screen.getByRole('button', { name: 'Продолжить' })
    )

    expect(
      await screen.findByText('Введите имя')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Укажите дату рождения')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Выберите город')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Выберите хотя бы один навык')
    ).toBeInTheDocument()

    expect(onSubmit).not.toHaveBeenCalled()
  })
  it('Не пропускает дальше, если заполнены все поля, но не выбран навык', async () => {
    const { user, onSubmit } = setup()

    await fillRequiredFields(user)

    await user.click(
      screen.getByRole('button', { name: 'Продолжить' })
    )

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Выберите хотя бы один навык')

    expect(onSubmit).not.toHaveBeenCalled()
  })
  it('Передаёт данные без аватара и с полом «не указан»', async () => {
    const { user, onSubmit } = setup()

    await fillRequiredFields(user)

    await user.click(
      screen.getByRole('combobox', {
        name: categoryLabel,
      })
    )

    await user.click(
      screen.getByRole('option', {
        name: 'Иностранные языки',
      })
    )

    await user.click(
      screen.getByRole('combobox', {
        name: subcategoryLabel,
      })
    )

    await user.click(
      screen.getByRole('option', {
        name: 'Английский',
      })
    )

    await user.click(
      screen.getByRole('button', { name: 'Продолжить' })
    )

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'Анна',
        birthDate: '2000-08-15',
        gender: 'не указан',
        cityId: 'city_1',
        avatarUrl: null,
        wantsToLearn: ['sub_english'],
      })
    })
  })
  it('Возвращает назад без валидации и передаёт частично заполненную форму', async () => {
    const { user, onBack, onSubmit } = setup()

    await user.type(
      screen.getByLabelText('Имя'),
      'Анна'
    )

    await user.click(
      screen.getByRole('button', { name: 'Назад' })
    )

    expect(onBack).toHaveBeenCalledWith({
      ...emptyValues,
      name: 'Анна',
    })

    expect(onSubmit).not.toHaveBeenCalled()

    expect(
      screen.queryByRole('alert')
    ).not.toBeInTheDocument()
  })
  it('Восстанавливает ранее введённые значения', () => {
    setup({
      ...emptyValues,
      name: 'Анна',
      birthDate: '2000-08-15',
      gender: 'женский',
      cityId: 'city_1',
      wantsToLearn: ['sub_english'],
    })

    expect(
      screen.getByLabelText('Имя')
    ).toHaveValue('Анна')

    expect(
      screen.getByLabelText('Дата рождения')
    ).toHaveValue('15.08.2000')

    expect(
      screen.getByRole('combobox', { name: 'Пол' })
    ).toHaveValue('Женский')

    expect(
      screen.getByRole('combobox', { name: 'Город' })
    ).toHaveValue('Москва')

    expect(
      screen.getByText('Английский')
    ).toBeInTheDocument()
  })
})
