import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { City, User } from '@/shared/types'
import { ProfileForm } from './ProfileForm'

const mockUser: User = {
  id: 'user-1',
  name: 'Мария',
  email: 'maria@example.com',
  password: 'test-password',
  birthDate: '1995-10-28',
  gender: 'женский',
  cityId: 'city-1',
  about: 'Люблю учиться новому',
  avatarUrl: '/avatar.jpg',
  wantsToLearn: [],
  likesCount: 0,
  createdAt: '2026-01-01',
}

const cities: City[] = [
  { id: 'city-1', name: 'Москва' },
  { id: 'city-2', name: 'Санкт-Петербург' },
]

describe('ProfileForm', () => {
  it('заполняет поля данными пользователя', () => {
    render(
      <ProfileForm
        user={mockUser}
        cities={cities}
        onSubmit={vi.fn()}
      />,
    )

    expect(screen.getByLabelText('Почта')).toHaveValue(mockUser.email)
    expect(screen.getByLabelText('Имя')).toHaveValue(mockUser.name)
    expect(screen.getByLabelText('Дата рождения')).toHaveValue('28.10.1995')
    expect(screen.getByLabelText('Пол')).toHaveValue('Женский')
    expect(screen.getByLabelText('Город')).toHaveValue('Москва')
    expect(screen.getByLabelText('О себе')).toHaveValue(mockUser.about)
    expect(screen.getByAltText('Аватар пользователя')).toHaveAttribute(
  'src',
  mockUser.avatarUrl,
)
  })

  it('разрешает редактирование почты, имени и описания по карандашу', async () => {
    const user = userEvent.setup()

    render(
      <ProfileForm
        user={mockUser}
        cities={cities}
        onSubmit={vi.fn()}
      />,
    )

    for (const label of ['Почта', 'Имя', 'О себе']) {
      const field = screen.getByLabelText(label)

      expect(field).toHaveAttribute('readonly')

      await user.click(
        screen.getByRole('button', {
          name: `Редактировать: ${label}`,
        }),
      )

      expect(field).not.toHaveAttribute('readonly')
    }
  })

  it('передаёт изменённые данные при нажатии на Сохранить', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(
      <ProfileForm
        user={mockUser}
        cities={cities}
        onSubmit={onSubmit}
      />,
    )

    await user.click(
      screen.getByRole('button', { name: 'Редактировать: Имя' }),
    )

    const nameInput = screen.getByLabelText('Имя')

    await user.clear(nameInput)
    await user.type(nameInput, 'Анна')

    expect(onSubmit).not.toHaveBeenCalled()

    await user.click(
      screen.getByRole('button', { name: 'Сохранить' }),
    )

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith({
      email: mockUser.email,
      name: 'Анна',
      birthDate: mockUser.birthDate,
      gender: mockUser.gender,
      cityId: mockUser.cityId,
      about: mockUser.about,
      avatarUrl: mockUser.avatarUrl,
    })
  })
})
