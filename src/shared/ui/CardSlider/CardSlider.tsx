import { Children, isValidElement, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import styles from './CardSlider.module.scss'
import { Button } from '@/shared/ui/Button'

type CardSliderProps = {
  children: ReactNode
}

export function CardSlider({ children }: CardSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canGoBack, setCanGoBack] = useState(false)
  const [canGoForward, setCanGoForward] = useState(false)

  const updateArrows = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const remaining = track.scrollWidth - track.clientWidth - track.scrollLeft
    setCanGoBack(track.scrollLeft > 1)
    setCanGoForward(remaining > 1)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    updateArrows()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateArrows)
    observer?.observe(track)
    Array.from(track.children).forEach((child) => observer?.observe(child))
    window.addEventListener('resize', updateArrows)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', updateArrows)
    }
  }, [children, updateArrows])

  function scroll(direction: -1 | 1) {
    const track = trackRef.current
    const firstCard = track?.firstElementChild
    if (!track || !firstCard) return
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0
    track.scrollBy({
      left: direction * (firstCard.getBoundingClientRect().width + gap),
      behavior: 'smooth',
    })
  }

  return (
    <div className={styles.slider}>
      <div
        ref={trackRef}
        className={styles.track}
        role="region"
        aria-label="Лента карточек"
        onScroll={updateArrows}
      >
        {Children.toArray(children).map((child, index) => (
          <div className={styles.card} key={isValidElement(child) ? child.key : index}>
            {child}
          </div>
        ))}
      </div>
      {canGoBack && (
        <Button
          className={`${styles.arrow} ${styles.previous}`}
          iconName="right"
          mode="icon"
          label="Предыдущие карточки"
          isLabelHidden
          onClick={() => scroll(-1)}
        />
      )}
      {canGoForward && (
        <Button
          className={`${styles.arrow} ${styles.next}`}
          iconName="right"
          mode="icon"
          label="Следующие карточки"
          isLabelHidden
          onClick={() => scroll(1)}
        />
      )}
    </div>
  )
}
