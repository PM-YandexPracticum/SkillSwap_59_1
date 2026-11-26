import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Pagination } from 'swiper/modules'
import styles from './Slider.module.css'
import { useState, useRef } from 'react'
import type { Swiper as SwiperType } from 'swiper'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

type SliderProps = {
  images: string[]
}

export function Slider({ images }: SliderProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const swiperRef = useRef<SwiperType | null>(null)

  const getVisibleIndices = (current: number, total: number) => {
    if (total <= 3) return Array.from({ length: total }, (_, i) => i)
    if (current === 0) return [0, 1, 2]
    if (current === total - 1) return [total - 3, total - 2, total - 1]
    return [current - 1, current, current + 1]
  }

  const visibleIndices = getVisibleIndices(activeIndex, images.length)

  return (
    <section className={styles.slider}>
      <Swiper
        modules={[Navigation, Pagination]}
        navigation
        spaceBetween={20}
        slidesPerView={1}
        freeMode={true}
        className={styles.swiper}
        onSwiper={(swiper) => (swiperRef.current = swiper)}
        onSlideChange={(swiper: SwiperType) => {
          setActiveIndex(swiper.activeIndex)
        }}
      >
        {images.map((img, i) => (
          <SwiperSlide key={i}>
            <img src={img} alt={`Слайд ${i + 1}`} />
          </SwiperSlide>
        ))}
      </Swiper>

      <div className={styles.pagination}>
        {visibleIndices.map((index) => {
          const beforeCount = index
          const afterCount = images.length - 1 - index
          const isTop = index === visibleIndices[0]
          const isBottom = index === visibleIndices[visibleIndices.length - 1]

          return (
            <div
              key={index}
              className={`${styles.bullet} ${index === activeIndex ? styles.active : ''}`}
              onClick={() => swiperRef.current?.slideTo(index)}
            >
              <img src={images[index]} alt="" />
              {isTop && beforeCount > 0 && <div className={styles.overlay}>+{beforeCount}</div>}
              {isBottom && afterCount > 0 && <div className={styles.overlay}>+{afterCount}</div>}
            </div>
          )
        })}
      </div>
    </section>
  )
}
