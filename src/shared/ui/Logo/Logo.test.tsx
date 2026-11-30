import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { Logo } from './Logo'
import { ROUTES } from '@/shared/lib/constants'

describe('Logo', () => {
  it('ведет на главную страницу', () => {
    render(
      <MemoryRouter>
        <Logo />
      </MemoryRouter>,
    )

    const link = screen.getByRole('link', { name: /SkillSwap/ })

    expect(link).toHaveAttribute('href', ROUTES.HOME)
  })
})
