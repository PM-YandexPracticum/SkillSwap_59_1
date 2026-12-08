import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import { ThemeToggle } from './ThemeToggle'

describe('Проверка работы ThemeToggle', () => {
  beforeEach(() => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.THEME)
    document.documentElement.removeAttribute('data-theme')
  })

  afterEach(() => {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.THEME)
    document.documentElement.removeAttribute('data-theme')
  })

  it('По умолчанию использует светлую тему', () => {
    render(<ThemeToggle />)

    expect(document.documentElement).toHaveAttribute(
      'data-theme',
      'light',
    )

    expect(
      screen.getByRole('button', { name: 'Включить темную тему' }),
    ).toBeInTheDocument()
  })

  it('Переключает светлую тему на темную', async () => {
    const user = userEvent.setup()

    render(<ThemeToggle />)

    await user.click(
      screen.getByRole('button', { name: 'Включить темную тему' }),
    )

    expect(document.documentElement).toHaveAttribute(
      'data-theme',
      'dark',
    )
  })

  it('Переключает темную тему обратно на светлую', async () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.THEME, 'dark')

    const user = userEvent.setup()

    render(<ThemeToggle />)

    await user.click(
      screen.getByRole('button', { name: 'Включить светлую тему' }),
    )

    expect(document.documentElement).toHaveAttribute(
      'data-theme',
      'light',
    )
  })

  it('Сохраняет выбранную тему в localStorage', async () => {
    const user = userEvent.setup()

    render(<ThemeToggle />)

    await user.click(
      screen.getByRole('button', { name: 'Включить темную тему' }),
    )

    expect(
      localStorage.getItem(LOCAL_STORAGE_KEYS.THEME),
    ).toBe('dark')

    await user.click(
      screen.getByRole('button', { name: 'Включить светлую тему' }),
    )

    expect(
      localStorage.getItem(LOCAL_STORAGE_KEYS.THEME),
    ).toBe('light')
  })

  it('Применяет сохраненную темную тему при первом рендере', () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.THEME, 'dark')

    render(<ThemeToggle />)

    expect(document.documentElement).toHaveAttribute(
      'data-theme',
      'dark',
    )

    expect(
      screen.getByRole('button', { name: 'Включить светлую тему' }),
    ).toBeInTheDocument()
  })

  it('Меняет подпись кнопки при переключении темы', async () => {
    const user = userEvent.setup()

    render(<ThemeToggle />)

    const button = screen.getByRole('button', {
      name: 'Включить темную тему',
    })

    await user.click(button)

    expect(button).toHaveAccessibleName('Включить светлую тему')

    await user.click(button)

    expect(button).toHaveAccessibleName('Включить темную тему')
  })

  it('Меняет иконку луны на солнце и обратно', async () => {
    const user = userEvent.setup()

    render(<ThemeToggle />)

    const button = screen.getByRole('button', {
      name: 'Включить темную тему',
    })

    expect(
      button.querySelector('use'),
    ).toHaveAttribute('href', expect.stringContaining('#icon-moon'))

    await user.click(button)

    expect(
      button.querySelector('use'),
    ).toHaveAttribute('href', expect.stringContaining('#icon-sun'))

    await user.click(button)

    expect(
      button.querySelector('use'),
    ).toHaveAttribute('href', expect.stringContaining('#icon-moon'))
  })

  it('Сохраняет тему после повторного монтирования компонента', async () => {
    const user = userEvent.setup()

    const { unmount } = render(<ThemeToggle />)

    await user.click(
      screen.getByRole('button', { name: 'Включить темную тему' }),
    )

    unmount()

    render(<ThemeToggle />)

    expect(document.documentElement).toHaveAttribute(
      'data-theme',
      'dark',
    )

    expect(
      screen.getByRole('button', { name: 'Включить светлую тему' }),
    ).toBeInTheDocument()
  })

  it('Использует светлую тему при некорректном сохраненном значении', () => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.THEME, 'invalid')

    render(<ThemeToggle />)

    expect(document.documentElement).toHaveAttribute(
      'data-theme',
      'light',
    )
  })
})
