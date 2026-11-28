import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Controller, useForm } from 'react-hook-form'

import { Select } from './Select'
import type { SelectProps } from './Select'

const genderOptions = [
  { value: 'unspecified', label: 'Не указан' },
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
]

const cityOptions = [
  { value: '1', label: 'Москва' },
  { value: '2', label: 'Санкт-Петербург' },
  { value: '3', label: 'Казань' },
  { value: '4', label: 'Краснодар' },
  { value: '5', label: 'Екатеринбург' },
]

function createMockProps(): SelectProps {
  return {
    label: 'Пол',
    placeholder: 'Выберите пол',
    options: genderOptions,
    value: '',
    onChange: vi.fn(),
  }
}

function createSearchableMockProps(): SelectProps {
  return {
    label: 'Город',
    placeholder: 'Выберите город',
    options: cityOptions,
    value: '',
    onChange: vi.fn(),
    searchable: true,
  }
}

describe('Проверка работы компонента Select', () => {
  it('Отображаются подпись и плейсхолдер, список закрыт', () => {
    const props = createMockProps()

    render(<Select {...props} />)

    const input = screen.getByRole('combobox', {
      name: 'Пол',
    })

    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute('placeholder', 'Выберите пол')
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(input).toHaveAttribute('readonly')

    expect(
      screen.queryByRole('listbox')
    ).not.toBeInTheDocument()
  })
  it('Список открывается по клику на поле', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<Select {...props} />)

    const input = screen.getByRole('combobox')

    await user.click(input)

    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getAllByRole('option')).toHaveLength(3)
    expect(input).toHaveAttribute('aria-expanded', 'true')
  })
  it('Список открывается и закрывается по клику на шеврон', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<Select {...props} />)

    await user.click(
      screen.getByRole('button', { name: 'Открыть список' })
    )

    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Закрыть список' })
    )

    expect(
      screen.queryByRole('listbox')
    ).not.toBeInTheDocument()
  })
  it('Список закрывается при клике за пределами компонента', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(
      <>
        <Select {...props} />
        <button type="button">Вне компонента</button>
      </>
    )

    await user.click(screen.getByRole('combobox'))

    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Вне компонента' })
    )

    expect(
      screen.queryByRole('listbox')
    ).not.toBeInTheDocument()
  })
  it('Список закрывается при нажатии Escape', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<Select {...props} />)

    await user.click(screen.getByRole('combobox'))

    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(
      screen.queryByRole('listbox')
    ).not.toBeInTheDocument()
  })
  it('При выборе варианта вызывается onChange и список закрывается', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<Select {...props} />)

    await user.click(screen.getByRole('combobox'))

    await user.click(
      screen.getByRole('option', { name: 'Женский' })
    )

    expect(props.onChange).toHaveBeenCalledTimes(1)
    expect(props.onChange).toHaveBeenCalledWith('female')

    expect(
      screen.queryByRole('listbox')
    ).not.toBeInTheDocument()
  })
  it('В поле отображается название выбранного варианта', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<Select {...props} value="female" />)

    const input = screen.getByRole('combobox')

    expect(input).toHaveValue('Женский')

    await user.click(input)

    expect(
      screen.getByRole('option', { name: 'Женский' })
    ).toHaveAttribute('aria-selected', 'true')
  })
  it('Вариант можно выбрать с помощью стрелочек и Enter', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(<Select {...props} />)

    await user.tab()

    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')

    expect(props.onChange).toHaveBeenCalledWith('male')

    expect(
      screen.queryByRole('listbox')
    ).not.toBeInTheDocument()
  })
  it('Список закрывается при нажатии Tab', async () => {
    const props = createMockProps()
    const user = userEvent.setup()

    render(
      <>
        <Select {...props} />
        <button type="button">Следующее поле</button>
      </>
    )

    await user.click(screen.getByRole('combobox'))

    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.tab()

    expect(
      screen.queryByRole('listbox')
    ).not.toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Следующее поле' })
    ).toHaveFocus()
  })
})

describe('Проверка работы поиска в Select', () => {
  it('При включённом поиске поле доступно для ввода', () => {
    const props = createSearchableMockProps()

    render(<Select {...props} />)

    expect(
      screen.getByRole('combobox')
    ).not.toHaveAttribute('readonly')
  })
  it('Список фильтруется по части названия без учёта регистра', async () => {
    const props = createSearchableMockProps()
    const user = userEvent.setup()

    render(<Select {...props} />)

    const input = screen.getByRole('combobox')

    await user.click(input)
    await user.type(input, 'БУРГ')

    expect(screen.getAllByRole('option')).toHaveLength(2)

    expect(
      screen.getByRole('option', { name: 'Санкт-Петербург' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('option', { name: 'Екатеринбург' })
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('option', { name: 'Москва' })
    ).not.toBeInTheDocument()

    expect(props.onChange).not.toHaveBeenCalled()
  })
  it('При отсутствии совпадений список остаётся пустым', async () => {
    const props = createSearchableMockProps()
    const user = userEvent.setup()

    render(<Select {...props} />)

    const input = screen.getByRole('combobox')

    await user.click(input)
    await user.type(input, 'абвгд')

    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.queryAllByRole('option')).toHaveLength(0)
  })
  it('Крестик очищает поисковый текст и восстанавливает список', async () => {
    const props = createSearchableMockProps()
    const user = userEvent.setup()

    render(<Select {...props} />)

    const input = screen.getByRole('combobox')

    await user.click(input)
    await user.type(input, 'моск')

    expect(screen.getAllByRole('option')).toHaveLength(1)

    expect(
      screen.queryByRole('button', { name: 'Закрыть список' })
    ).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Очистить поиск' })
    )

    expect(input).toHaveValue('')
    expect(screen.getAllByRole('option')).toHaveLength(5)

    expect(
      screen.queryByRole('button', { name: 'Очистить поиск' })
    ).not.toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Закрыть список' })
    ).toBeInTheDocument()

    expect(props.onChange).not.toHaveBeenCalled()
  })
  it('Можно выбрать вариант из отфильтрованного списка', async () => {
    const props = createSearchableMockProps()
    const user = userEvent.setup()

    render(<Select {...props} />)

    const input = screen.getByRole('combobox')

    await user.click(input)
    await user.type(input, 'бург')

    await user.click(
      screen.getByRole('option', { name: 'Екатеринбург' })
    )

    expect(props.onChange).toHaveBeenCalledTimes(1)
    expect(props.onChange).toHaveBeenCalledWith('5')

    expect(
      screen.queryByRole('listbox')
    ).not.toBeInTheDocument()
  })
  it('Навигация с клавиатуры работает по отфильтрованному списку', async () => {
    const props = createSearchableMockProps()
    const user = userEvent.setup()

    render(<Select {...props} />)

    const input = screen.getByRole('combobox')

    await user.click(input)
    await user.type(input, 'бург')

    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')

    expect(props.onChange).toHaveBeenCalledWith('5')
  })
  it('При отмене поиска сохраняется ранее выбранное значение', async () => {
    const props = createSearchableMockProps()
    const user = userEvent.setup()

    render(<Select {...props} value="1" />)

    const input = screen.getByRole('combobox')

    expect(input).toHaveValue('Москва')

    await user.click(input)
    await user.type(input, 'бург')

    expect(input).toHaveValue('бург')

    await user.keyboard('{Escape}')

    expect(input).toHaveValue('Москва')
    expect(props.onChange).not.toHaveBeenCalled()

    expect(
      screen.queryByRole('listbox')
    ).not.toBeInTheDocument()
  })
})

interface FormValues {
  city: string
}

function TestForm({
  onSubmit,
}: {
  onSubmit: (data: FormValues) => void
}) {
  const { control, handleSubmit } = useForm<FormValues>({
    defaultValues: {
      city: '',
    },
  })

  return (
    <form onSubmit={handleSubmit((data) => onSubmit(data))}>
      <Controller
        name="city"
        control={control}
        render={({ field }) => (
          <Select
            label="Город"
            placeholder="Выберите город"
            options={cityOptions}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            searchable
          />
        )}
      />

      <button type="submit">Отправить</button>
    </form>
  )
}

describe('Интеграция Select с react-hook-form', () => {
  it('Выбранное значение передаётся при отправке формы', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<TestForm onSubmit={onSubmit} />)

    const input = screen.getByRole('combobox')

    await user.click(input)
    await user.type(input, 'моск')

    await user.click(
      screen.getByRole('option', { name: 'Москва' })
    )

    expect(input).toHaveValue('Москва')
    expect(onSubmit).not.toHaveBeenCalled()

    await user.click(
      screen.getByRole('button', { name: 'Отправить' })
    )

    expect(onSubmit).toHaveBeenCalledTimes(1)

    expect(onSubmit).toHaveBeenCalledWith({
      city: '1',
    })
  })
  it('Поисковый текст не передаётся в данные формы', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<TestForm onSubmit={onSubmit} />)

    const input = screen.getByRole('combobox')

    await user.click(input)
    await user.type(input, 'моск')

    await user.click(
      screen.getByRole('button', { name: 'Отправить' })
    )

    expect(onSubmit).toHaveBeenCalledWith({
      city: '',
    })
  })
})
