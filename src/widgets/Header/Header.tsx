import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/shared/ui/Button';
import { Logo } from '@/shared/ui/Logo';
import { SearchInput } from '@/shared/ui/SearchInput';
import { Avatar } from '@/shared/ui/Avatar';
import type { User } from '@/shared/types';

import { ROUTES } from '@/shared/lib/constants';
import styles from './Header.module.css';

type HeaderUser = Pick<User, 'name'> &
  Partial<Pick<User, 'avatarUrl'>>;

interface HeaderProps {
  className?: string
  user?: HeaderUser | null;
}

export function Header({ className, user }: HeaderProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  return (
    <header className={className ? `${styles.header} ${className}` : styles.header}>
      <Logo />

      <nav className={styles.headerLinks} aria-label="Основная навигация проекта">
        <Button
          className={styles.link}
          label='О проекте'
          mode='link'
          onClick={() => {}}
        />
        <Button
          className={styles.link}
          label='Все навыки'
          mode='link'
          iconName="chevronDown"
          iconPosition='right'
          onClick={() => {}}
        />
      </nav>

      <SearchInput value={query} onChange={setQuery} />

      <div className={styles.headerActions}>
        <div className={styles.headerIcons}>
          <Button
            label="Сменить тему"
            mode="icon"
            iconName="moon"
            isLabelHidden
            onClick={() => {}}
          />

          {user && (
            <>
              <Button
                label="Уведомления"
                mode="icon"
                iconName="bell"
                isLabelHidden
                onClick={() => {}}
              />

              <Button
                label="Избранное"
                mode="icon"
                iconName="heart"
                isLabelHidden
                onClick={() => navigate(ROUTES.FAVORITES)}
              />
            </>
          )}
        </div>

        {user ? (
          <div className={styles.userInfo}>
            <span className={styles.userName}>
              {user.name}
            </span>

            <Avatar
              src={user.avatarUrl ?? null}
              alt={`Аватар пользователя ${user.name}`}
              size="s"
            />
          </div>
        ) : (
          <div className={styles.authButtons}>
            <Button
              label="Войти"
              mode="secondary"
              onClick={() => navigate(ROUTES.LOGIN)}
            />

            <Button
              label="Зарегистрироваться"
              mode="primary"
              onClick={() => navigate(ROUTES.REGISTER)}
            />
          </div>
        )}
      </div>
    </header>
  );
}
