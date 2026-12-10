import type { AuthUser } from '@/shared/types'
import { getStorageItem, setStorageItem, removeStorageItem } from '@/shared/lib/storage'

/** Читает текущего авторизованного пользователя из localStorage */
export function getAuthUser(): AuthUser | null {
  try {
    return getStorageItem('AUTH_USER', null)
  } catch {
    return null
  }
}

/** Сохраняет пользователя и mock-токен в localStorage */
export function saveAuthUser(user: Omit<AuthUser, 'token'>): AuthUser {
  const authUser: AuthUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    token: 'mock_token_' + user.id,
  }
  setStorageItem('AUTH_USER', authUser)
  return authUser
}

/** Удаляет пользователя из localStorage (logout) */
export function clearAuthUser(): void {
  removeStorageItem('AUTH_USER')
}
