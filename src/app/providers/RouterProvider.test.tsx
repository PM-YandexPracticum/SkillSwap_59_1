import { render, screen, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRouter } from './RouterProvider'

const state = vi.hoisted(() => ({ shouldThrow: false }))

vi.mock('@/pages/CatalogPage', () => ({
  default: () => {
    if (state.shouldThrow) throw new Error('Test render failure')
    return <h1>Каталог</h1>
  },
}))

afterEach(() => {
  state.shouldThrow = false
  vi.restoreAllMocks()
})

describe('error pages', () => {
  it('opens the 500 page and returns to the catalog', async () => {
    window.history.pushState({}, '', '/500')
    render(<AppRouter />)

    expect(await screen.findByRole('heading', { name: 'На сервере произошла ошибка' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'На главную' }))
    expect(await screen.findByRole('heading', { name: 'Каталог' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/')
  })

  it('shows the 404 page for an unknown address', async () => {
    window.history.pushState({}, '', '/unknown-page')
    render(<AppRouter />)

    expect(await screen.findByRole('heading', { name: 'Страница не найдена' })).toBeInTheDocument()
  })

  it('shows the 500 page when a component fails during rendering', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    state.shouldThrow = true
    window.history.pushState({}, '', '/')
    render(<AppRouter />)

    expect(await screen.findByRole('heading', { name: 'На сервере произошла ошибка' })).toBeInTheDocument()
    state.shouldThrow = false
    fireEvent.click(screen.getByRole('button', { name: 'На главную' }))
    expect(await screen.findByRole('heading', { name: 'Каталог' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/')
  })
})
