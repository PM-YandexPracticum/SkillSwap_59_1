import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { describe, expect, it } from 'vitest'
import { FormInput } from './FormInput'

describe('FormInput', () => {
  it('отображает подпись (label) и плейсхолдер', () => {
    render(<FormInput label="Email" type="email" placeholder="Введите email" />)

    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Введите email')).toBeInTheDocument()
  })

  it('показывает текст ошибки только когда передана непустая строка error', () => {
    const { rerender } = render(
      <FormInput label="Email" type="email" placeholder="Введите email" />,
    )

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    rerender(
      <FormInput
        label="Email"
        type="email"
        placeholder="Введите email"
        error="Email или пароль введён неверно"
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Email или пароль введён неверно')
  })

  it('показывает hint под полем и заменяет его ошибкой', () => {
    const { rerender } = render(<FormInput label="Пароль" type="password" hint="Надежный" />)

    expect(screen.getByText('Надежный')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    rerender(
      <FormInput
        label="Пароль"
        type="password"
        hint="Надежный"
        error="Пароль должен содержать не менее 8 знаков"
      />,
    )

    expect(screen.queryByText('Надежный')).not.toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Пароль должен содержать не менее 8 знаков')
  })

  it('поддерживает состояние ошибки без текста (error={true})', () => {
    render(<FormInput label="Email" type="email" error={true} />)

    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('отображает кнопку-глаз только для type="password"', () => {
    const { rerender } = render(<FormInput label="Email" type="email" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()

    rerender(<FormInput label="Пароль" type="password" />)
    expect(screen.getByRole('button', { name: 'Показать пароль' })).toBeInTheDocument()
  })

  it('показывает и скрывает пароль при клике на иконку глаза', async () => {
    const user = userEvent.setup()

    render(<FormInput label="Пароль" type="password" placeholder="Введите пароль" />)

    const input = screen.getByLabelText('Пароль')
    const toggleButton = screen.getByRole('button', {
      name: 'Показать пароль',
    })

    // Изначально пароль скрыт и отображается обычный глаз
    expect(input).toHaveAttribute('type', 'password')
    expect(toggleButton.querySelector('use')).toHaveAttribute(
      'href',
      expect.stringContaining('#icon-eye'),
    )

    // Показываем пароль — иконка меняется на перечёркнутый глаз
    await user.click(toggleButton)

    expect(input).toHaveAttribute('type', 'text')
    expect(toggleButton).toHaveAccessibleName('Скрыть пароль')
    expect(toggleButton.querySelector('use')).toHaveAttribute(
      'href',
      expect.stringContaining('#icon-eye-off'),
    )

    // Снова скрываем пароль — возвращается обычный глаз
    await user.click(toggleButton)

    expect(input).toHaveAttribute('type', 'password')
    expect(toggleButton).toHaveAccessibleName('Показать пароль')
    expect(toggleButton.querySelector('use')).toHaveAttribute(
      'href',
      expect.stringContaining('#icon-eye'),
    )
  })

  it('корректно подключается к react-hook-form через register', async () => {
    const user = userEvent.setup()

    function TestForm() {
      const { register } = useForm<{ email: string }>()
      return (
        <FormInput label="Email" type="email" placeholder="Введите email" {...register('email')} />
      )
    }

    render(<TestForm />)

    const input = screen.getByLabelText('Email')
    await user.type(input, 'petrov@mail.ru')

    expect(input).toHaveValue('petrov@mail.ru')
  })

  it('поле без editable доступно для редактирования сразу', () => {
    render(<FormInput label="Имя" />)

    expect(screen.getByLabelText('Имя')).not.toHaveAttribute('readonly')
    expect(screen.queryByRole('button', { name: 'Редактировать: Имя' })).not.toBeInTheDocument()
  })

  it('разрешает редактирование поля после клика на карандаш', async () => {
    const user = userEvent.setup()

    render(<FormInput label="Имя" defaultValue="Мария" editable />)

    const input = screen.getByLabelText('Имя')
    const editButton = screen.getByRole('button', {
      name: 'Редактировать: Имя',
    })

    expect(input).toHaveAttribute('readonly')
    expect(input).toHaveValue('Мария')
    expect(editButton).toHaveAttribute('type', 'button')

    await user.click(editButton)

    expect(input).not.toHaveAttribute('readonly')
    expect(editButton).not.toBeInTheDocument()

    await user.clear(input)
    await user.type(input, 'Анна')

    expect(input).toHaveValue('Анна')
  })

  it('не разрешает редактирование отключенного поля', () => {
    render(<FormInput label="Имя" editable disabled />)

    expect(screen.getByLabelText('Имя')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Редактировать: Имя' })).toBeDisabled()
  })
})
