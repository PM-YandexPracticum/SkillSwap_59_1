import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'
import { useAppSelector } from '@/store/hooks'
import { selectIsAuthenticated } from '../../model/authSlice'

/**
 * Защищает вложенные маршруты: авторизованный пользователь видит страницу,
 * гость перенаправляется на страницу входа.
 *
 * `replace` заменяет запись в истории, поэтому кнопка «назад»
 * не возвращает гостя на защищённую страницу.
 */
export function PrivateRoute() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }

  return <Outlet />
}
