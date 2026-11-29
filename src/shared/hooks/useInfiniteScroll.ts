import { useEffect, useRef, useState } from 'react'
import { useDebounce } from './useDebounce'

export interface UseInfiniteScrollOptions {
  totalItems: number // всего элементов в списке
  initialCount?: number // сколько элементов отображать изначально (по умолчанию 6)
  step?: number // по сколько элементов подгружать за один шаг (по умолчанию 6 по ТЗ)
  delay?: number // задержка перед подгрузкой в мс (по умолчанию 1000 мс = 1 сек по ТЗ)
}

export function useInfiniteScroll({
  totalItems,
  initialCount = 6,
  step = 6,
  delay = 1000,
}: UseInfiniteScrollOptions) {
  // количество карточек, которые сейчас видны пользователю
  const [visibleCount, setVisibleCount] = useState(() => Math.min(initialCount, totalItems))

  // находится ли пустой элемент-маячок в области видимости экрана
  const [isIntersecting, setIsIntersecting] = useState(false)

  // ссылка на пустой DOM-элемент в конце списка, за которым следит IntersectionObserver
  const targetRef = useRef<HTMLDivElement | null>(null)

  // есть ли ещё карточки для подгрузки
  const hasMore = visibleCount < totalItems

  // идёт ли сейчас ожидание подгрузки, маячок -> экране -> подгружать
  const isLoading = isIntersecting && hasMore

  // синхронизируем visibleCount, если totalItems изменился, фильтрации - начальной загрузке
  useEffect(() => {
    setVisibleCount((prev) => {
      if (totalItems === 0) return 0
      if (prev === 0) return Math.min(initialCount, totalItems)
      return Math.min(prev, totalItems)
    })
  }, [totalItems, initialCount])

  useEffect(() => {
    const target = targetRef.current

    // если элемента нет или карточки закончились — не запускаем наблюдатель
    if (!target || !hasMore) {
      setIsIntersecting(false)
      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting)
    })

    observer.observe(target)

    // обязательно отключаем наблюдатель при размонтировании компонента
    return () => {
      observer.disconnect()
    }
  }, [hasMore, visibleCount])

  // Ключ ожидания для дебаунса (visibleCount при видимом маячке, иначе -1).
  // После подгрузки ключ обновляется, перезапуская таймер, пока маячок на экране.
  const loadKey = isLoading ? visibleCount : -1
  const debouncedLoadKey = useDebounce(loadKey, delay)

  // задержка прошла, маячок всё ещё на экране и ключ относится к текущей порции —
  // показываем следующие карточки
  useEffect(() => {
    if (isLoading && debouncedLoadKey === visibleCount) {
      setVisibleCount((prev) => Math.min(prev + step, totalItems))
    }
  }, [isLoading, debouncedLoadKey, visibleCount, step, totalItems])

  return {
    visibleCount,
    hasMore,
    isLoading,
    targetRef,
  }
}
