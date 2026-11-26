import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useInfiniteScroll } from './useInfiniteScroll'

describe('useInfiniteScroll', () => {
  let observeMock: ReturnType<typeof vi.fn>
  let disconnectMock: ReturnType<typeof vi.fn>
  let intersectionCallback: IntersectionObserverCallback

  beforeEach(() => {
    vi.useFakeTimers()
    observeMock = vi.fn()
    disconnectMock = vi.fn()

    // Мокаем IntersectionObserver для тестовой среды jsdom
    class MockIntersectionObserver implements IntersectionObserver {
      readonly root: Element | Document | null = null
      readonly rootMargin: string = ''
      readonly thresholds: ReadonlyArray<number> = []

      constructor(callback: IntersectionObserverCallback) {
        intersectionCallback = callback
      }

      observe = observeMock
      unobserve = vi.fn()
      disconnect = disconnectMock
      takeRecords = vi.fn(() => [])
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  // Рендерим хук и сразу привязываем DOM-элемент к targetRef
  const setup = (initialTotal: number) => {
    const target = document.createElement('div')

    const hook = renderHook(
      ({ totalItems }: { totalItems: number }) => {
        const value = useInfiniteScroll({ totalItems })
        value.targetRef.current = target
        return value
      },
      { initialProps: { totalItems: initialTotal } },
    )

    return { ...hook, target }
  }

  // Имитируем попадание маячка на экран или уход с него
  const triggerIntersection = (isIntersecting: boolean) => {
    act(() => {
      intersectionCallback(
        [{ isIntersecting } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      )
    })
  }

  const advance = (ms: number) => {
    act(() => {
      vi.advanceTimersByTime(ms)
    })
  }

  it('подгружает следующие 6 карточек через 1 секунду при появлении пустого элемента на экране', () => {
    const { result, target } = setup(20)

    expect(result.current.visibleCount).toBe(6)
    expect(observeMock).toHaveBeenCalledWith(target)

    triggerIntersection(true)
    expect(result.current.isLoading).toBe(true)

    // Раньше 1 секунды порция не меняется
    advance(500)
    expect(result.current.visibleCount).toBe(6)

    // Через 1 секунду показываются следующие 6 карточек
    advance(500)
    expect(result.current.visibleCount).toBe(12)

    triggerIntersection(false)
    expect(result.current.isLoading).toBe(false)
  })

  it('не срабатывает повторно во время ожидания 1 секунды', () => {
    const { result } = setup(30)

    triggerIntersection(true)

    // Повторный вызов во время ожидания не должен запустить вторую подгрузку
    advance(400)
    triggerIntersection(true)

    advance(600)
    expect(result.current.visibleCount).toBe(12)

    advance(999)
    expect(result.current.visibleCount).toBe(12)
  })

  it('продолжает подгружать порции, пока пустой элемент остаётся на экране, и останавливается в конце списка', () => {
    const { result } = setup(20)

    triggerIntersection(true)

    advance(1000)
    expect(result.current.visibleCount).toBe(12)

    advance(1000)
    expect(result.current.visibleCount).toBe(18)

    // Добираем остаток списка и останавливаемся
    advance(1000)
    expect(result.current.visibleCount).toBe(20)
    expect(result.current.hasMore).toBe(false)

    advance(3000)
    expect(result.current.visibleCount).toBe(20)
  })

  it('не застревает, если пользователь быстро вернулся к концу списка сразу после подгрузки', () => {
    const { result } = setup(30)

    triggerIntersection(true)
    advance(1000)
    expect(result.current.visibleCount).toBe(12)

    // Маячок ушёл с экрана и через 300 мс вернулся обратно
    triggerIntersection(false)
    advance(300)
    triggerIntersection(true)

    advance(999)
    expect(result.current.visibleCount).toBe(12)

    advance(1)
    expect(result.current.visibleCount).toBe(18)
  })

  it('отменяет подгрузку, если пустой элемент ушёл с экрана раньше задержки', () => {
    const { result } = setup(20)

    triggerIntersection(true)
    advance(500)
    triggerIntersection(false)
    advance(1000)

    expect(result.current.visibleCount).toBe(6)
    expect(result.current.isLoading).toBe(false)
  })

  it('не срабатывает при отсутствии карточек для подгрузки', () => {
    const { result } = setup(6)

    expect(result.current.hasMore).toBe(false)
    expect(result.current.isLoading).toBe(false)
    expect(observeMock).not.toHaveBeenCalled()

    advance(1000)
    expect(result.current.visibleCount).toBe(6)
  })

  it('подстраивается под изменение totalItems', () => {
    const { result, rerender } = setup(0)
    expect(result.current.visibleCount).toBe(0)

    // Данные загрузились
    rerender({ totalItems: 20 })
    expect(result.current.visibleCount).toBe(6)

    // Список сократился (например, после фильтрации)
    rerender({ totalItems: 4 })
    expect(result.current.visibleCount).toBe(4)
  })

  it('отключает IntersectionObserver при размонтировании компонента', () => {
    const { unmount } = setup(20)

    expect(observeMock).toHaveBeenCalledTimes(1)

    unmount()

    expect(disconnectMock).toHaveBeenCalledTimes(1)
  })
})
