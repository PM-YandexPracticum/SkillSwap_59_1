import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Textarea } from './Textarea'

describe('Textarea', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('связывает подпись (label) с полем и показывает плейсхолдер', () => {
    render(
      <Textarea
        label="Описание"
        placeholder="Коротко опишите, чему можете научить"
      />
    )

    const field = screen.getByLabelText('Описание')
    expect(field).toBeInstanceOf(HTMLTextAreaElement)
    expect(
      screen.getByPlaceholderText('Коротко опишите, чему можете научить')
    ).toBe(field)
  })

  it('ставит курсор в поле при клике по подписи', async () => {
    const user = userEvent.setup()
    render(<Textarea label="Описание" />)

    await user.click(screen.getByText('Описание'))

    expect(screen.getByLabelText('Описание')).toHaveFocus()
  })

  it('показывает текст ошибки только когда передана непустая строка error', () => {
    const { rerender } = render(<Textarea label="Описание" />)

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    rerender(<Textarea label="Описание" error="Опишите навык подробнее" />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Опишите навык подробнее'
    )
  })

  it('при ошибке ставит aria-invalid и связывает текст ошибки с полем через aria-describedby', () => {
    render(<Textarea label="Описание" error="Опишите навык подробнее" />)

    const field = screen.getByLabelText('Описание')
    const alert = screen.getByRole('alert')

    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAttribute('aria-describedby', alert.id)
    expect(field).toHaveAccessibleDescription('Опишите навык подробнее')
  })

  it('поддерживает состояние ошибки без текста (error={true})', () => {
    render(<Textarea label="Описание" error={true} />)

    const field = screen.getByLabelText('Описание')
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).not.toHaveAttribute('aria-describedby')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('не считает ошибкой пустую строку и строку из пробелов', () => {
    const { rerender } = render(<Textarea label="Описание" error="" />)

    const field = screen.getByLabelText('Описание')
    expect(field).not.toHaveAttribute('aria-invalid')

    rerender(<Textarea label="Описание" error="   " />)

    expect(field).not.toHaveAttribute('aria-invalid')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('без ошибки не ставит aria-invalid и aria-describedby', () => {
    render(<Textarea label="Описание" />)

    const field = screen.getByLabelText('Описание')
    expect(field).not.toHaveAttribute('aria-invalid')
    expect(field).not.toHaveAttribute('aria-describedby')
  })

  it('показывает hint под полем и заменяет его ошибкой', () => {
    const { rerender } = render(
      <Textarea label="Описание" hint="Минимум 20 символов" />
    )

    const field = screen.getByLabelText('Описание')
    expect(screen.getByText('Минимум 20 символов')).toBeInTheDocument()
    expect(field).toHaveAccessibleDescription('Минимум 20 символов')

    rerender(
      <Textarea
        label="Описание"
        hint="Минимум 20 символов"
        error="Опишите навык подробнее"
      />
    )

    expect(screen.queryByText('Минимум 20 символов')).not.toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Опишите навык подробнее'
    )
    expect(field).toHaveAccessibleDescription('Опишите навык подробнее')
  })

  it('подстраивает высоту под содержимое', () => {
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(200)

    render(<Textarea label="Описание" defaultValue="Длинный текст" />)

    expect(screen.getByLabelText('Описание')).toHaveStyle({ height: '200px' })
  })

  it('корректно подключается к react-hook-form через register', async () => {
    const user = userEvent.setup()

    function TestForm() {
      const { register } = useForm<{ description: string }>()
      return (
        <Textarea
          label="Описание"
          placeholder="Коротко опишите, чему можете научить"
          {...register('description')}
        />
      )
    }

    render(<TestForm />)

    const field = screen.getByLabelText('Описание')
    await user.type(field, 'Научу рисовать акварелью')

    expect(field).toHaveValue('Научу рисовать акварелью')
  })
    it('поле без editable доступно для редактирования сразу', () => {
    render(<Textarea label="О себе" />)

    expect(screen.getByLabelText('О себе')).not.toHaveAttribute('readonly')
    expect(
      screen.queryByRole('button', { name: 'Редактировать: О себе' }),
    ).not.toBeInTheDocument()
  })

  it('разрешает редактирование поля после клика на карандаш', async () => {
    const user = userEvent.setup()

    render(
      <Textarea
        label="О себе"
        defaultValue="Люблю учиться новому"
        editable
      />,
    )

    const textarea = screen.getByLabelText('О себе')
    const editButton = screen.getByRole('button', {
      name: 'Редактировать: О себе',
    })

    expect(textarea).toHaveAttribute('readonly')
    expect(textarea).toHaveValue('Люблю учиться новому')
    expect(editButton).toHaveAttribute('type', 'button')

    await user.click(editButton)

    expect(textarea).not.toHaveAttribute('readonly')
    expect(editButton).not.toBeInTheDocument()

    await user.clear(textarea)
    await user.type(textarea, 'Люблю путешествовать')

    expect(textarea).toHaveValue('Люблю путешествовать')
  })

  it('не разрешает редактирование отключенного поля', () => {
    render(<Textarea label="О себе" editable disabled />)

    expect(screen.getByLabelText('О себе')).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Редактировать: О себе' }),
    ).toBeDisabled()
  })
})
