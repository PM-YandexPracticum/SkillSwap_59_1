import { useAppSelector } from '@/store/hooks'

export function useIsFavorite() {
  const favorites = useAppSelector((state) => state.favorites.favoritesIds)

  return (currentUserId: string | null, authorId: string) => {
    if (!currentUserId) return false
    return favorites[currentUserId]?.includes(authorId) ?? false
  }
}
