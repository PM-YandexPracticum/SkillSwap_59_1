import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { selectFilters, setSearchQuery } from '@/features/filters'

import { Button } from '@/shared/ui/Button'
import { Logo } from '@/shared/ui/Logo'
import { SearchInput } from '@/shared/ui/SearchInput'
import { Avatar } from '@/shared/ui/Avatar'
import { AllSkillsList } from '@/widgets/AllSkillsList'
import type { User } from '@/shared/types'

import { ROUTES } from '@/shared/lib/constants'
import styles from './Header.module.css'
import { useDebounce } from '@/shared/hooks/useDebounce'

type HeaderUser = Pick<User, 'name'> & Partial<Pick<User, 'avatarUrl'>>

interface HeaderProps {
  className?: string
  user?: HeaderUser | null
}

export function Header({ className, user }: HeaderProps) {
  const { searchQuery } = useAppSelector(selectFilters)
  const [query, setQuery] = useState(searchQuery)
  const debouncedQuery = useDebounce(query, 500)
  const [isSkillsOpen, setIsSkillsOpen] = useState(false)
  const skillsRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  useEffect(() => {
    if (debouncedQuery === searchQuery) return
    dispatch(setSearchQuery(debouncedQuery))
  }, [debouncedQuery, dispatch, searchQuery])

  useEffect(() => {
    if (!isSkillsOpen) return undefined

    // клик вне кнопки и панели закрывает меню
    const handleMouseDown = (event: MouseEvent) => {
      if (!skillsRef.current?.contains(event.target as Node)) {
        setIsSkillsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsSkillsOpen(false)
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isSkillsOpen])

  return (
    <header className={className ? `${styles.header} ${className}` : styles.header}>
      <Logo />

      <nav className={styles.headerLinks} aria-label="Основная навигация проекта">
        <Button
          className={styles.link}
          label="О проекте"
          mode="link"
          onClick={() => navigate(ROUTES.ABOUT)}
        />
        <div ref={skillsRef}>
          <Button
            className={styles.link}
            label="Все навыки"
            mode="link"
            iconName="chevronDown"
            iconPosition="right"
            aria-expanded={isSkillsOpen}
            onClick={() => setIsSkillsOpen((prev) => !prev)}
          />

          {isSkillsOpen && (
            <div className={styles.skillsPanel}>
              <AllSkillsList />
            </div>
          )}
        </div>
      </nav>

      <SearchInput value={query} onChange={(value) => setQuery(value)} />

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
            <span className={styles.userName}>{user.name}</span>

            <Avatar
              src={user.avatarUrl ?? null}
              alt={`Аватар пользователя ${user.name}`}
              size="s"
            />
          </div>
        ) : (
          <div className={styles.authButtons}>
            <Button label="Войти" mode="secondary" onClick={() => navigate(ROUTES.LOGIN)} />

            <Button
              label="Зарегистрироваться"
              mode="primary"
              onClick={() => navigate(ROUTES.REGISTER)}
            />
          </div>
        )}
      </div>
    </header>
  )
}
