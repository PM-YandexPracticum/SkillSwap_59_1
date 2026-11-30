import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { FiltersBar } from './FiltersBar'
import type { FiltersBarProps } from './FiltersBar'

function createMockProps(): FiltersBarProps {
  return {
    typeOptions: [
      { value: 'all', label: 'Всё' },
      { value: 'learn', label: 'Хочу научиться' },
      { value: 'teach', label: 'Могу научить' },
    ],

    categoryOptions: [
      {
        id: 'category_business',
        name: 'Бизнес и карьера',
        color: '#EEE7F7',
        icon: 'briefcase',
        subcategories: [
          { id: 'subcategory_sales', name: 'Продажи и переговоры' },
          { id: 'subcategory_brand', name: 'Личный бренд' },
        ],
      },
      {
        id: 'category_languages',
        name: 'Иностранные языки',
        color: '#E7F2F7',
        icon: 'globe',
        subcategories: [
          { id: 'subcategory_english', name: 'Английский' },
          { id: 'subcategory_german', name: 'Немецкий' },
        ],
      },
    ],

    genderOptions: [
      { value: 'all', label: 'Не имеет значения' },
      { value: 'мужской', label: 'Мужской' },
      { value: 'женский', label: 'Женский' },
    ],

    cityOptions: [
      { id: 'city_1', name: 'Москва' },
      { id: 'city_2', name: 'Санкт-Петербург' },
      { id: 'city_3', name: 'Казань' },
      { id: 'city_4', name: 'Краснодар' },
      { id: 'city_5', name: 'Екатеринбург' },
      { id: 'city_6', name: 'Самара' },
    ],

    selectedType: 'all',
    selectedSubcategories: [],
    selectedGender: 'all',
    selectedCities: [],

    activeFiltersCount: 0,

    onTypeChange: vi.fn(),
    onSubcategoriesChange: vi.fn(),
    onGenderChange: vi.fn(),
    onCitiesChange: vi.fn(),
    onReset: vi.fn(),
  }
}

describe('Проверка работы компонента FiltersBar', () => {
  it('Отображает шапку без активных фильтров', () => {
    const props = createMockProps()

    render(<FiltersBar {...props} />)

    expect(screen.getByRole('heading', { name: 'Фильтры' })).toBeInTheDocument()

    expect(screen.queryByRole('button', { name: 'Сбросить' })).not.toBeInTheDocument()
  })
  it('Отображает шапку с активными фильтрами', () => {
    const props = createMockProps()

    render(<FiltersBar {...props} activeFiltersCount={3} />)

    expect(screen.getByRole('heading', { name: 'Фильтры (3)' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Сбросить' })).toBeInTheDocument()
  })
  it('По умолчанию выбраны радиокнопки «Всё» и «Не имеет значения»', () => {
    const props = createMockProps()

    render(<FiltersBar {...props} />)

    expect(screen.getByRole('radio', { name: 'Всё' })).toBeChecked()

    expect(screen.getByRole('radio', { name: 'Не имеет значения' })).toBeChecked()

    expect(screen.getByRole('radio', { name: 'Хочу научиться' })).not.toBeChecked()

    expect(screen.getByRole('radio', { name: 'Могу научить' })).not.toBeChecked()

    expect(screen.getByRole('radio', { name: 'Мужской' })).not.toBeChecked()

    expect(screen.getByRole('radio', { name: 'Женский' })).not.toBeChecked()
  })
  it('При нажатии на кнопку «Сбросить» вызывается onReset ровно один раз', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<FiltersBar {...props} activeFiltersCount={3} />)

    const resetButton = screen.getByRole('button', {
      name: 'Сбросить',
    })

    expect(props.onReset).not.toHaveBeenCalled()

    await user.click(resetButton)

    expect(props.onReset).toHaveBeenCalledTimes(1)
  })

  it('При клике на «Хочу научиться» вызывается onTypeChange(learn)', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<FiltersBar {...props} />)

    const filterRadio = screen.getByRole('radio', {
      name: 'Хочу научиться',
    })

    await user.click(filterRadio)

    expect(props.onTypeChange).toHaveBeenCalledTimes(1)
    expect(props.onTypeChange).toHaveBeenCalledWith('learn')
    expect(props.onGenderChange).not.toHaveBeenCalled()
  })
  it('При клике на «Женский» вызывается onGenderChange(женский)', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<FiltersBar {...props} />)

    const genderRadio = screen.getByRole('radio', {
      name: 'Женский',
    })

    await user.click(genderRadio)

    expect(props.onGenderChange).toHaveBeenCalledTimes(1)
    expect(props.onGenderChange).toHaveBeenCalledWith('женский')
    expect(props.onTypeChange).not.toHaveBeenCalled()
  })
  it('Отображает выбранные значения, переданные через пропсы', () => {
    const props = createMockProps()

    render(
      <FiltersBar
        {...props}
        selectedType="teach"
        selectedGender="женский"
        selectedCities={['city_1', 'city_3']}
        activeFiltersCount={4}
      />,
    )

    expect(screen.getByRole('radio', { name: 'Могу научить' })).toBeChecked()

    expect(screen.getByRole('radio', { name: 'Женский' })).toBeChecked()

    expect(screen.getByRole('checkbox', { name: 'Москва' })).toBeChecked()

    expect(screen.getByRole('checkbox', { name: 'Казань' })).toBeChecked()

    expect(screen.getByRole('checkbox', { name: 'Санкт-Петербург' })).not.toBeChecked()
  })
  it('При выборе города вызывается onCitiesChange с массивом выбранных ID', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<FiltersBar {...props} />)

    const cityCheckbox = screen.getByRole('checkbox', {
      name: 'Москва',
    })

    await user.click(cityCheckbox)

    expect(props.onCitiesChange).toHaveBeenCalledTimes(1)
    expect(props.onCitiesChange).toHaveBeenCalledWith(['city_1'])
  })
  it('Отображает варианты фильтров, переданные через пропсы', () => {
    const props = createMockProps()

    render(
      <FiltersBar
        {...props}
        typeOptions={[{ value: 'all', label: 'Все навыки' }]}
        genderOptions={[{ value: 'all', label: 'Любой пол' }]}
        cityOptions={[{ id: 'test_city', name: 'Тестовый город' }]}
        categoryOptions={[]}
      />,
    )

    expect(screen.getByRole('radio', { name: 'Все навыки' })).toBeInTheDocument()

    expect(screen.getByRole('radio', { name: 'Любой пол' })).toBeInTheDocument()

    expect(screen.getByRole('checkbox', { name: 'Тестовый город' })).toBeInTheDocument()

    expect(screen.getAllByRole('radio')).toHaveLength(2)
    expect(screen.getAllByRole('checkbox')).toHaveLength(1)
  })

  it('Раздел «Навыки» находится между типом навыка и полом автора', () => {
    const props = createMockProps()

    render(<FiltersBar {...props} />)

    const headings = screen
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent)

    expect(headings).toEqual(['Навыки', 'Пол автора', 'Город'])
  })
  it('При выборе категории навыков вызывается onSubcategoriesChange с ID подкатегорий', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<FiltersBar {...props} />)

    await user.click(screen.getByRole('checkbox', { name: 'Иностранные языки' }))

    expect(props.onSubcategoriesChange).toHaveBeenCalledTimes(1)
    expect(props.onSubcategoriesChange).toHaveBeenCalledWith([
      'subcategory_english',
      'subcategory_german',
    ])
    expect(props.onCitiesChange).not.toHaveBeenCalled()
  })
})
