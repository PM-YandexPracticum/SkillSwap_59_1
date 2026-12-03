import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { ROUTES } from '@/shared/lib/constants'

import { Footer } from './Footer'

function renderFooter() {
  return render(
    <MemoryRouter initialEntries={[ROUTES.HOME]}>
      <Routes>
        <Route path={ROUTES.HOME} element={<Footer />} />
        <Route path={ROUTES.ABOUT} element={<h1>Страница о проекте</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Footer', () => {
  it('ссылка «О проекте» ведёт на страницу о проекте', () => {
    renderFooter()

    expect(screen.getByRole('link', { name: 'О проекте' })).toHaveAttribute(
      'href',
      ROUTES.ABOUT,
    )
  })

  it('клик по «О проекте» открывает страницу о проекте', async () => {
    const user = userEvent.setup()
    renderFooter()

    await user.click(screen.getByRole('link', { name: 'О проекте' }))

    expect(screen.getByRole('heading', { name: 'Страница о проекте' })).toBeInTheDocument()
  })

  it('ссылка «Все навыки» ведёт на каталог навыков', () => {
    renderFooter()

    expect(screen.getByRole('link', { name: 'Все навыки' })).toHaveAttribute(
      'href',
      ROUTES.ALL_SKILLS,
    )
  })
})