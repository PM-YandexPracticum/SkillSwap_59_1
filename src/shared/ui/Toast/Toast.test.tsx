import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Toast } from './Toast'

describe('Toast', () => {
  it('показывает переданный текст', () => {
    render(<Toast message="Олег принял ваш обмен" onClose={vi.fn()} />)

    expect(screen.getByText('Олег принял ваш обмен')).toBeInTheDocument()
  })

  it('показывает иконку лампочки из спрайта', () => {
    const { container } = render(<Toast message="Олег принял ваш обмен" onClose={vi.fn()} />)

    expect(container.querySelector('use')?.getAttribute('href')).toContain('#icon-lightbulb')
  })

  it('показывает кнопку действия с переданной подписью', () => {
    render(
      <Toast
        message="Олег принял ваш обмен"
        actionLabel="Перейти"
        onAction={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Перейти' })).toBeInTheDocument()
  })

  it('без подписи кнопки показывает только крестик', () => {
    render(<Toast message="Олег принял ваш обмен" onClose={vi.fn()} />)

    expect(screen.queryByRole('button', { name: 'Перейти' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('клик по кнопке действия вызывает onAction и не вызывает onClose', async () => {
    const onAction = vi.fn()
    const onClose = vi.fn()

    render(
      <Toast
        message="Олег принял ваш обмен"
        actionLabel="Перейти"
        onAction={onAction}
        onClose={onClose}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Перейти' }))

    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('клик по крестику вызывает onClose и не вызывает onAction', async () => {
    const onAction = vi.fn()
    const onClose = vi.fn()

    render(
      <Toast
        message="Олег принял ваш обмен"
        actionLabel="Перейти"
        onAction={onAction}
        onClose={onClose}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Закрыть уведомление' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onAction).not.toHaveBeenCalled()
  })

  it('крестик и кнопка действия — настоящие кнопки', () => {
    render(
      <Toast
        message="Олег принял ваш обмен"
        actionLabel="Перейти"
        onAction={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    screen.getAllByRole('button').forEach((button) => {
      expect(button.tagName).toBe('BUTTON')
      expect(button).toHaveAttribute('type', 'button')
    })
  })

  it('сам себя не закрывает: после кликов тост остаётся на месте', async () => {
    render(
      <Toast
        message="Олег принял ваш обмен"
        actionLabel="Перейти"
        onAction={vi.fn()}
        onClose={vi.fn()}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Перейти' }))
    await userEvent.click(screen.getByRole('button', { name: 'Закрыть уведомление' }))

    expect(screen.getByText('Олег принял ваш обмен')).toBeInTheDocument()
  })
})
