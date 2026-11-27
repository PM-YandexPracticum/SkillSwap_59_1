import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { ROUTES } from '@/shared/lib/constants';
import { Header } from './Header';

const mockUser = {
  name: 'Олег',
  avatarUrl: '/images/avatars/user_1.jpg',
};

describe('Проверка работы Header', () => {
  it('Показывает кнопки входа и регистрации гостю', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    )

    expect(
      screen.getByRole('button', { name: 'Войти' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Зарегистрироваться' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Сменить тему' })
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Избранное' })
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Уведомления' })
    ).not.toBeInTheDocument()
  })
  it('Показывает имя, аватар, кнопку избранное и уведомления авторизованному пользователю', () => {
    render(
      <MemoryRouter>
        <Header user={mockUser} />
      </MemoryRouter>
    )

    expect(
      screen.getByText(mockUser.name)
    ).toBeInTheDocument()

    expect(
      screen.getByRole('img', {
        name: `Аватар пользователя ${mockUser.name}`,
      })
    ).toHaveAttribute('src', mockUser.avatarUrl)

    expect(
      screen.getByRole('button', { name: 'Сменить тему' })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Уведомления' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Избранное' })
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Войти' })
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Зарегистрироваться' })
    ).not.toBeInTheDocument()
  });
  it('Переходит на страницу избранного при клике на сердечко', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={[ROUTES.HOME]}>
        <Routes>
          <Route
            path={ROUTES.HOME}
            element={<Header user={mockUser} />}
          />

          <Route
            path={ROUTES.FAVORITES}
            element={<h1>Страница избранного</h1>}
          />
        </Routes>
      </MemoryRouter>
    );

    await user.click(
      screen.getByRole('button', { name: 'Избранное' })
    )

    expect(
      screen.getByRole('heading', { name: 'Страница избранного' })
    ).toBeInTheDocument()
  })
})

