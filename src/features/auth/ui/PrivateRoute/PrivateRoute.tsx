import { Navigate, Outlet, useLocation } from 'react-router-dom'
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
  const location = useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        replace
        state={{
          from: location.pathname + location.search + location.hash,
        }}
      />
    )
  }

  return <Outlet />
}
