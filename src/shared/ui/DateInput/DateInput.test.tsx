import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Controller, useForm } from 'react-hook-form'
import { describe, expect, it } from 'vitest'
import { DateInput } from './DateInput'

type FormValues = {
  birthDate: string
}

function TestForm() {
  const { control, watch } = useForm<FormValues>({
    defaultValues: {
      birthDate: '',
    },
  })

  const birthDate = watch('birthDate')

  return (
    <form>
      <Controller
        name="birthDate"
        control={control}
        render={({ field }) => (
          <DateInput
            label="Дата рождения"
            name={field.name}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <p>
        Значение формы: {birthDate || 'не выбрано'}
      </p>
    </form>
  )
}

describe('DateInput', () => {
  it('передаёт подтверждённую дату в react-hook-form', async () => {
    const user = userEvent.setup()

    render(<TestForm />)

    const input = screen.getByLabelText('Дата рождения')

    await user.type(input, '15082000')

    expect(input).toHaveValue('15.08.2000')
    expect(
      screen.getByText('Значение формы: не выбрано')
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Выбрать' })
    )

    expect(
      screen.getByText('Значение формы: 2000-08-15')
    ).toBeInTheDocument()
  })

  it('не сохраняет дату при нажатии «Отменить»', async () => {
    const user = userEvent.setup()

    render(<TestForm />)

    const input = screen.getByLabelText('Дата рождения')

    await user.type(input, '15082000')

    expect(input).toHaveValue('15.08.2000')

    await user.click(
      screen.getByRole('button', { name: 'Отменить' })
    )

    expect(input).toHaveValue('')
    expect(
      screen.getByText('Значение формы: не выбрано')
    ).toBeInTheDocument()
  })

  it('не сохраняет несуществующую дату', async () => {
    const user = userEvent.setup()

    render(<TestForm />)

    const input = screen.getByLabelText('Дата рождения')

    await user.type(input, '31022020')

    expect(input).toHaveValue('31.02.2020')

    await user.click(
      screen.getByRole('button', { name: 'Выбрать' })
    )

    expect(
      screen.getByText(
        'Введите корректную дату не позднее сегодняшней'
      )
    ).toBeInTheDocument()

    expect(
      screen.getByText('Значение формы: не выбрано')
    ).toBeInTheDocument()
  })

  it('не сохраняет будущую дату', async () => {
    const user = userEvent.setup()

    render(<TestForm />)

    const input = screen.getByLabelText('Дата рождения')

    await user.type(input, '31129999')

    expect(input).toHaveValue('31.12.9999')

    await user.click(
      screen.getByRole('button', { name: 'Выбрать' })
    )

    expect(
      screen.getByText(
        'Введите корректную дату не позднее сегодняшней'
      )
    ).toBeInTheDocument()

    expect(
      screen.getByText('Значение формы: не выбрано')
    ).toBeInTheDocument()
  })

  it('закрывает календарь по Escape без сохранения', async () => {
    const user = userEvent.setup()

    render(<TestForm />)

    const input = screen.getByLabelText('Дата рождения')

    await user.type(input, '15082000')

    expect(input).toHaveValue('15.08.2000')

    await user.keyboard('{Escape}')

    expect(input).toHaveValue('')
    expect(
      screen.queryByRole('button', { name: 'Выбрать' })
    ).not.toBeInTheDocument()

    expect(
      screen.getByText('Значение формы: не выбрано')
    ).toBeInTheDocument()
  })

  it('закрывает календарь при клике вне поля', async () => {
    const user = userEvent.setup()

    render(<TestForm />)

    const input = screen.getByLabelText('Дата рождения')

    await user.type(input, '15082000')

    expect(input).toHaveValue('15.08.2000')

    await user.click(
      screen.getByText('Значение формы: не выбрано')
    )

    expect(input).toHaveValue('')
    expect(
      screen.queryByRole('button', { name: 'Выбрать' })
    ).not.toBeInTheDocument()

    expect(
      screen.getByText('Значение формы: не выбрано')
    ).toBeInTheDocument()
  })
})