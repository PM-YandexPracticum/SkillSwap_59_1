import { generatePath, useNavigate } from 'react-router-dom'
import { useAppDispatch } from '@/store/hooks'
import { ROUTES } from '@/shared/lib/constants'
import { markAsRead } from './notificationsSlice'

export function useNotificationClick() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  return (id: string, skillId: string): void => {
    dispatch(markAsRead(id))
    navigate(generatePath(ROUTES.SKILL, { id: skillId }))
  }
}
