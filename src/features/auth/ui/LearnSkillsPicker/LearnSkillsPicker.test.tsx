
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'

import { categoriesReducer, loadCategories } from '@/entities/skill'

import { LearnSkillsPicker } from './LearnSkillsPicker'

const categoryLabel =
  'Категория навыка, которому хотите научиться'

const subcategoryLabel =
  'Подкатегория навыка, которому хотите научиться'

function setup(initialValue: string[] = [], error?: string) {
  const store = configureStore({
    reducer: {
      categories: categoriesReducer,
    },
  })

  store.dispatch(
    loadCategories.fulfilled(
      [
        {
          id: 'category_languages',
          name: 'Иностранные языки',
          color: '#E7F2F7',
          icon: 'globe',
          subcategories: [
            { id: 'sub_english', name: 'Английский' },
            { id: 'sub_german', name: 'Немецкий' },
          ],
        },
        {
          id: 'category_business',
          name: 'Бизнес и карьера',
          color: '#EEE7F7',
          icon: 'briefcase',
          subcategories: [
            { id: 'sub_brand', name: 'Личный бренд' },
          ],
        },
      ],
      'test-request',
      undefined,
    ),
  )

  const onChange = vi.fn()
  const user = userEvent.setup()

  function TestWrapper() {
    const [value, setValue] = useState(initialValue)

    return (
      <LearnSkillsPicker
        value={value}
        onChange={(newValue) => {
          onChange(newValue)
          setValue(newValue)
        }}
        error={error}
      />
    )
  }

  render(
    <Provider store={store}>
      <TestWrapper />
    </Provider>,
  )

  return { user, onChange }
}

describe('Проверка работы компонента LearnSkillsPicker', () => {
  it('Отображает только подкатегории выбранной категории', async () => {
    const { user } = setup()

    await user.click(
      screen.getByRole('combobox', { name: categoryLabel }),
    )

    await user.click(
      screen.getByRole('option', { name: 'Иностранные языки' }),
    )

    await user.click(
      screen.getByRole('combobox', { name: subcategoryLabel }),
    )

    expect(
      screen.getByRole('option', { name: 'Английский' }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('option', { name: 'Немецкий' }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('option', { name: 'Личный бренд' }),
    ).not.toBeInTheDocument()
  })
  it('Добавляет тег и очищает оба поля', async () => {
    const { user, onChange } = setup()

    const categorySelect = screen.getByRole('combobox', {
      name: categoryLabel,
    })

    const subcategorySelect = screen.getByRole('combobox', {
      name: subcategoryLabel,
    })

    await user.click(categorySelect)

    await user.click(
      screen.getByRole('option', { name: 'Иностранные языки' }),
    )

    await user.click(subcategorySelect)

    await user.click(
      screen.getByRole('option', { name: 'Английский' }),
    )

    expect(onChange).toHaveBeenCalledWith(['sub_english'])

    expect(screen.getByText('Английский')).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Удалить Английский' }),
    ).toBeInTheDocument()

    expect(categorySelect).toHaveValue('')
    expect(subcategorySelect).toHaveValue('')
  })
  it('Не позволяет повторно добавить выбранную подкатегорию', async () => {
    const { user, onChange } = setup(['sub_english'])

    await user.click(
      screen.getByRole('combobox', { name: categoryLabel }),
    )

    await user.click(
      screen.getByRole('option', { name: 'Иностранные языки' }),
    )

    await user.click(
      screen.getByRole('combobox', { name: subcategoryLabel }),
    )

    const listbox = screen.getByRole('listbox', {
      name: subcategoryLabel,
    })

    expect(
      within(listbox).queryByRole('option', { name: 'Английский' }),
    ).not.toBeInTheDocument()

    expect(
      within(listbox).getByRole('option', { name: 'Немецкий' }),
    ).toBeInTheDocument()

    expect(onChange).not.toHaveBeenCalled()
  })
  it('Позволяет добавлять навыки из разных категорий', async () => {
    const { user, onChange } = setup(['sub_english'])

    await user.click(
      screen.getByRole('combobox', { name: categoryLabel }),
    )

    await user.click(
      screen.getByRole('option', { name: 'Бизнес и карьера' }),
    )

    await user.click(
      screen.getByRole('combobox', { name: subcategoryLabel }),
    )

    await user.click(
      screen.getByRole('option', { name: 'Личный бренд' }),
    )

    expect(onChange).toHaveBeenCalledWith([
      'sub_english',
      'sub_brand',
    ])

    expect(screen.getByText('Английский')).toBeInTheDocument()
    expect(screen.getByText('Личный бренд')).toBeInTheDocument()
  })
  it('Удаляет тег при нажатии на крестик', async () => {
    const { user, onChange } = setup([
      'sub_english',
      'sub_german',
    ])

    await user.click(
      screen.getByRole('button', { name: 'Удалить Английский' }),
    )

    expect(onChange).toHaveBeenCalledWith(['sub_german'])

    expect(
      screen.queryByText('Английский'),
    ).not.toBeInTheDocument()

    expect(screen.getByText('Немецкий')).toBeInTheDocument()
  })
  it('Отображает переданный текст ошибки', () => {
    setup([], 'Выберите хотя бы один навык')

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Выберите хотя бы один навык',
    )
  })
  it('Не отображает ошибку, если она не передана', () => {
    setup()

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
