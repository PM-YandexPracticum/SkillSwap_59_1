import { configureStore } from '@reduxjs/toolkit'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { usersReducer } from '@/entities/user'
import type { User } from '@/shared/types'
import { RegisterStepOne } from './RegisterStepOne'

const SHORT_PASSWORD_HINT = 'Пароль должен содержать не менее 8 знаков'

function createUser(email: string): User {
  return {
    id: 'user_1',
    name: 'Тест',
    email,
    password: 'password123',
    birthDate: '1990-01-01',
    gender: 'не указан',
    cityId: 'city_1',
    avatarUrl: null,
    wantsToLearn: [],
    likesCount: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
  }
}

function renderForm(onSubmit = vi.fn(), users: User[] = []) {
  const store = configureStore({
    reducer: { users: usersReducer },
    preloadedState: {
      users: { items: users, status: 'succeeded' as const, error: null },
    },
  })

  render(
    <Provider store={store}>
      <MemoryRouter>
        <RegisterStepOne onSubmit={onSubmit} />
      </MemoryRouter>
    </Provider>,
  )

  return onSubmit
}

describe('RegisterStepOne', () => {
  it('показывает социальные кнопки, заглушку «или» и ссылку на вход', () => {
    renderForm()

    expect(
      screen.getByRole('button', { name: 'Продолжить с Google' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Продолжить с Apple' }),
    ).toBeInTheDocument()
    expect(screen.getByText('или')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Уже есть аккаунт? Войти' }),
    ).toHaveAttribute('href', '/login')
  })

  it('показывает ошибки валидации при пустой форме', async () => {
    const user = userEvent.setup()
    const onSubmit = renderForm()

    await user.click(screen.getByRole('button', { name: 'Далее' }))

    expect(await screen.findAllByRole('alert')).toHaveLength(2)
    expect(
      screen.getAllByRole('alert').map((alert) => alert.textContent),
    ).toEqual(expect.arrayContaining(['Введите email', SHORT_PASSWORD_HINT]))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('проверяет формат email и минимальную длину пароля', async () => {
    const user = userEvent.setup()
    const onSubmit = renderForm()

    await user.type(screen.getByLabelText('Email'), 'not-email')
    await user.type(screen.getByLabelText('Пароль'), '1234567')
    await user.click(screen.getByRole('button', { name: 'Далее' }))

    expect(
      await screen.findByText('Введите корректный email'),
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('alert').map((alert) => alert.textContent),
    ).toContain(SHORT_PASSWORD_HINT)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('меняет подсказку под паролем при достижении 8 символов', async () => {
    const user = userEvent.setup()
    renderForm()

    const passwordInput = screen.getByLabelText('Пароль')
    await user.type(passwordInput, '1234567')

    expect(screen.getByText(SHORT_PASSWORD_HINT)).toBeInTheDocument()
    expect(screen.queryByText('Надежный')).not.toBeInTheDocument()

    await user.type(passwordInput, '8')

    expect(screen.getByText('Надежный')).toBeInTheDocument()
    expect(screen.queryByText(SHORT_PASSWORD_HINT)).not.toBeInTheDocument()
  })

  it('показывает ошибку, если email уже есть среди пользователей', async () => {
    const user = userEvent.setup()
    const onSubmit = renderForm(vi.fn(), [createUser('taken@example.com')])

    await user.type(screen.getByLabelText('Email'), 'Taken@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Далее' }))

    expect(await screen.findByText('Email уже используется')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('отдаёт email и пароль странице регистрации при верных данных', async () => {
    const user = userEvent.setup()
    const onSubmit = renderForm()

    await user.type(screen.getByLabelText('Email'), 'new@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Далее' }))

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        email: 'new@example.com',
        password: 'password123',
      })
    })
  })
})
