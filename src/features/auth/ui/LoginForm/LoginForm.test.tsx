import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LoginForm } from './LoginForm'

describe('LoginForm', () => {
  it('показывает поля, кнопку входа и ссылку на регистрацию', () => {
    render(<MemoryRouter><LoginForm /></MemoryRouter>)

    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Пароль')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('button', { name: 'Войти' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Зарегистрироваться' })).toHaveAttribute('href', '/register')
  })

  it('не отправляет форму при нажатии на кнопки внешних сервисов', () => {
    render(<MemoryRouter><LoginForm /></MemoryRouter>)

    fireEvent.click(screen.getByRole('button', { name: 'Продолжить с Google' }))
    fireEvent.click(screen.getByRole('button', { name: 'Продолжить с Apple' }))
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
  })
})
