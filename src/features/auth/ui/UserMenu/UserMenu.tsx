
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { logout } from '@/features/auth/model/authSlice'
import { ROUTES } from '@/shared/lib/constants'
import { Avatar } from '@/shared/ui/Avatar'
import { Icon } from '@/shared/ui/Icon'
import { useAppDispatch } from '@/store/hooks'

import styles from './UserMenu.module.css'

interface UserMenuProps {
  userName: string
  avatarUrl?: string | null
}

export function UserMenu({ userName, avatarUrl }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isOpen) return

    const handleMouseDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleLogout = () => {
    dispatch(logout())
    setIsOpen(false)
    navigate(ROUTES.HOME, { replace: true })
  }

  return (
    <div className={styles.wrapper} ref={menuRef}>
      <button
        ref={triggerRef}
        className={styles.trigger}
        type="button"
        aria-label="Меню пользователя"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className={styles.userName}>{userName}</span>
        <Avatar
          src={avatarUrl ?? null}
          alt={`Аватар пользователя ${userName}`}
          size="s"
        />
      </button>

      {isOpen && (
        <nav
          id={menuId}
          className={styles.menu}
          aria-label="Навигация пользователя"
        >
          <Link
            className={styles.item}
            to={ROUTES.PROFILE}
            onClick={() => setIsOpen(false)}
          >
            <span>Личный кабинет</span>
          </Link>

          <button
            className={styles.item}
            type="button"
            onClick={handleLogout}
          >
            <span>Выйти из аккаунта</span>
            <Icon name="logout" className={styles.icon} />
          </button>
        </nav>
      )}
    </div>
  )
}
