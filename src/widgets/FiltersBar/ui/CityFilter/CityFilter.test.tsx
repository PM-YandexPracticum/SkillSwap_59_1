import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { CityFilter } from './CityFilter'
import type { CityFilterProps } from './CityFilter'

function createMockProps(): CityFilterProps {
  return {
    options: [
      { id: 'city_1', name: 'Москва' },
      { id: 'city_2', name: 'Санкт-Петербург' },
      { id: 'city_3', name: 'Казань' },
      { id: 'city_4', name: 'Краснодар' },
      { id: 'city_5', name: 'Екатеринбург' },
      { id: 'city_6', name: 'Самара' },
      { id: 'city_7', name: 'Воронеж' },
    ],

    value: [],
    onChange: vi.fn(),
  }
}

describe('Проверка работы компонента CityFilter', () => {
  it('По умолчанию отображаются только первые пять городов', () => {
    const props = createMockProps()

    render(<CityFilter {...props} />)

    expect(screen.getAllByRole('checkbox')).toHaveLength(5)

    expect(
      screen.getByRole('checkbox', { name: 'Москва' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('checkbox', { name: 'Екатеринбург' })
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('checkbox', { name: 'Самара' })
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('checkbox', { name: 'Воронеж' })
    ).not.toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Все города' })
    ).toBeInTheDocument()
  })
  it('Происходит раскрытие списка городов по клику на кнопку "Все города"', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<CityFilter {...props} />)

    const allCityButton = screen.getByRole('button', { name: 'Все города'})

    await user.click(allCityButton)

    expect(screen.getAllByRole('checkbox')).toHaveLength(7)

    expect(
      screen.getByRole('checkbox', { name: 'Самара' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('checkbox', { name: 'Воронеж' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Свернуть' })
    ).toBeInTheDocument()
  })
  it('Происходит сворачивание списка городов по клику на кнопку «Свернуть»', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<CityFilter {...props} />)

    const allCityButton = screen.getByRole('button', {
      name: 'Все города',
    })

    await user.click(allCityButton)

    expect(screen.getAllByRole('checkbox')).toHaveLength(7)

    const collapseButton = screen.getByRole('button', {
      name: 'Свернуть',
    })

    await user.click(collapseButton)

    expect(screen.getAllByRole('checkbox')).toHaveLength(5)

    expect(
      screen.queryByRole('checkbox', { name: 'Самара' })
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('checkbox', { name: 'Воронеж' })
    ).not.toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Все города' })
    ).toBeInTheDocument()
  })
  it('Кнопка "Все города" отсутствует, если передано только пять городов', () => {
    const props = createMockProps()

    render(
      <CityFilter
        {...props}
        options={props.options.slice(0, 5)}
      />
    )

    expect(screen.getAllByRole('checkbox')).toHaveLength(5)

    expect(
      screen.queryByRole('button', { name: 'Все города' })
    ).not.toBeInTheDocument()
  })
  it('Добавление города к уже выбранным', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(
      <CityFilter
        {...props}
        value={['city_3']}
      />
    )
    const newCity = screen.getByRole('checkbox', { name: 'Москва' })

    await user.click(newCity)

    expect(props.onChange).toHaveBeenCalledWith(['city_3', 'city_1'])
  })
  it('Удаление одного из выбранных городов', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

   render(
      <CityFilter
        {...props}
        value={['city_1', 'city_3']}
      />
    )
    const city = screen.getByRole('checkbox', { name: 'Москва' })

    await user.click(city)

    expect(props.onChange).toHaveBeenCalledWith(['city_3'])
  })
  it('Снятие последней галочки', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

   render(
      <CityFilter
        {...props}
        value={['city_1']}
      />
    )
    const city = screen.getByRole('checkbox', { name: 'Москва' })

    await user.click(city)

    expect(props.onChange).toHaveBeenCalledWith([])
  })
  it('Сохранение выбранного города при сворачивании списка', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

   render(
      <CityFilter
        {...props}
        value={['city_6']}
      />
    )

    const allCityButton = screen.getByRole('button', {
      name: 'Все города',
    })

    await user.click(allCityButton)

    const collapseButton = screen.getByRole('button', {
      name: 'Свернуть',
    })

    expect(
      screen.getByRole('checkbox', { name: 'Самара' })
    ).toBeChecked()

    await user.click(collapseButton)

    expect(
      screen.queryByRole('checkbox', { name: 'Самара' })
    ).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Все города' })
    )

    expect(
      screen.getByRole('checkbox', { name: 'Самара' })
    ).toBeChecked()

    expect(props.onChange).not.toHaveBeenCalled()
  })
})
