import { configureStore } from '@reduxjs/toolkit'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { describe, expect, it, vi } from 'vitest'

import { categoriesReducer, loadCategories } from '@/entities/skill'
import {
  RegisterStepThree,
  type RegisterStepThreeValues,
} from './RegisterStepThree'

const emptyValues: RegisterStepThreeValues = {
  title: '',
  categoryId: '',
  subcategoryId: '',
  description: '',
  images: [],
}

const validValues: RegisterStepThreeValues = {
  title: 'Английский язык',
  categoryId: 'languages',
  subcategoryId: 'english',
  description: 'Научу разговорному английскому',
  images: ['data:image/png;base64,YQ=='],
}

function setup(defaultValues: RegisterStepThreeValues = emptyValues) {
  const store = configureStore({
    reducer: {
      categories: categoriesReducer,
    },
  })

  store.dispatch(
    loadCategories.fulfilled(
      [
        {
          id: 'languages',
          name: 'Иностранные языки',
          color: '#E7F2F7',
          icon: 'globe',
          subcategories: [
            { id: 'english', name: 'Английский' },
            { id: 'french', name: 'Французский' },
          ],
        },
        {
          id: 'art',
          name: 'Творчество',
          color: '#FCE8E8',
          icon: 'art',
          subcategories: [
            { id: 'drawing', name: 'Рисование' },
          ],
        },
      ],
      'test',
      undefined,
    ),
  )

  const onSubmit = vi.fn()
  const onBack = vi.fn()
  const user = userEvent.setup()

  const { container } = render(
    <Provider store={store}>
      <RegisterStepThree
        defaultValues={defaultValues}
        onSubmit={onSubmit}
        onBack={onBack}
      />
    </Provider>,
  )

  return { user, onSubmit, onBack, container }
}

const categoryInput = () =>
  screen.getByRole('combobox', {
    name: 'Категория навыка',
  })

const subcategoryInput = () =>
  screen.getByRole('combobox', {
    name: 'Подкатегория навыка',
  })

const continueButton = () =>
  screen.getByRole('button', {
    name: 'Продолжить',
  })

describe('Проверка работы RegisterStepThree', () => {
  it('Показывает ошибки всех обязательных полей', async () => {
    const { user, onSubmit } = setup()

    await user.click(continueButton())

    expect(
      await screen.findByText('Введите название навыка'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Выберите категорию навыка'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Выберите подкатегорию навыка'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Введите описание навыка'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Добавьте хотя бы одно изображение'),
    ).toBeInTheDocument()

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it.each([
    {
      field: 'title',
      value: '   ',
      message: 'Введите название навыка',
    },
    {
      field: 'categoryId',
      value: '',
      message: 'Выберите категорию навыка',
    },
    {
      field: 'subcategoryId',
      value: '',
      message: 'Выберите подкатегорию навыка',
    },
    {
      field: 'description',
      value: '   ',
      message: 'Введите описание навыка',
    },
    {
      field: 'images',
      value: [],
      message: 'Добавьте хотя бы одно изображение',
    },
  ])(
    'Не пропускает форму при ошибке в поле $field',
    async ({ field, value, message }) => {
      const { user, onSubmit } = setup({
        ...validValues,
        [field]: value,
      })

      await user.click(continueButton())

      expect(
        await screen.findByText(message),
      ).toBeInTheDocument()

      expect(onSubmit).not.toHaveBeenCalled()
    },
  )

  it('Без выбранной категории нет доступных подкатегорий', async () => {
    const { user } = setup()

    await user.click(subcategoryInput())

    expect(screen.queryAllByRole('option')).toHaveLength(0)
  })

  it('Показывает только подкатегории выбранной категории', async () => {
    const { user } = setup()

    await user.click(categoryInput())

    await user.click(
      screen.getByRole('option', {
        name: 'Иностранные языки',
      }),
    )

    await user.click(subcategoryInput())

    expect(screen.getAllByRole('option')).toHaveLength(2)

    expect(
      screen.getByRole('option', { name: 'Английский' }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('option', { name: 'Французский' }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('option', { name: 'Рисование' }),
    ).not.toBeInTheDocument()
  })

  it('Сбрасывает подкатегорию при смене категории', async () => {
    const { user } = setup(validValues)

    await user.click(categoryInput())

    await user.click(
      screen.getByRole('option', {
        name: 'Творчество',
      }),
    )

    expect(subcategoryInput()).toHaveValue('')

    await user.click(subcategoryInput())

    expect(screen.getAllByRole('option')).toHaveLength(1)

    expect(
      screen.getByRole('option', { name: 'Рисование' }),
    ).toBeInTheDocument()
  })

  it('Возвращает введенные данные по кнопке Назад без валидации', async () => {
    const { user, onBack, onSubmit } = setup()

    await user.type(
      screen.getByLabelText('Название навыка'),
      'Новый навык',
    )

    await user.click(
      screen.getByRole('button', { name: 'Назад' }),
    )

    expect(onBack).toHaveBeenCalledWith({
      ...emptyValues,
      title: 'Новый навык',
    })

    expect(onSubmit).not.toHaveBeenCalled()

    expect(
      screen.queryByRole('alert'),
    ).not.toBeInTheDocument()
  })

  it('Восстанавливает все поля и список изображений из defaultValues', () => {
    setup(validValues)

    expect(
      screen.getByLabelText('Название навыка'),
    ).toHaveValue(validValues.title)

    expect(categoryInput()).toHaveValue('Иностранные языки')

    expect(subcategoryInput()).toHaveValue('Английский')

    expect(
      screen.getByLabelText('Описание'),
    ).toHaveValue(validValues.description)

    expect(
      within(
        screen.getByRole('list', {
          name: 'Выбранные изображения',
        }),
      ).getAllByRole('listitem'),
    ).toHaveLength(1)
  })

  it('Передает заполненные данные с загруженным изображением', async () => {
    const { user, onSubmit, container } = setup({
      ...validValues,
      images: [],
    })

    const input = container.querySelector<HTMLInputElement>(
      'input[type="file"]',
    )!

    await user.upload(
      input,
      new File(['a'], 'skill.png', {
        type: 'image/png',
      }),
    )

    expect(
      await screen.findByText('1. skill.png'),
    ).toBeInTheDocument()

    await user.click(continueButton())

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(validValues),
    )
  })
})
