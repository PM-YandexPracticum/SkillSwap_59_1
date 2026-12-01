import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CardSlider } from './CardSlider'

function setDimensions(track: HTMLElement, scrollWidth: number, clientWidth: number, scrollLeft: number) {
  Object.defineProperties(track, {
    scrollWidth: { configurable: true, value: scrollWidth },
    clientWidth: { configurable: true, value: clientWidth },
    scrollLeft: { configurable: true, value: scrollLeft },
  })
}

describe('CardSlider', () => {
  it('показывает переданные карточки и скрывает стрелки без переполнения', () => {
    render(<CardSlider><div>Карточка 1</div><div>Карточка 2</div></CardSlider>)
    const track = screen.getByRole('region', { name: 'Лента карточек' })
    setDimensions(track, 600, 600, 0)
    fireEvent(window, new Event('resize'))

    expect(screen.getByText('Карточка 1')).toBeInTheDocument()
    expect(screen.getByText('Карточка 2')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Предыдущие карточки' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Следующие карточки' })).not.toBeInTheDocument()
  })

  it('плавно прокручивает на ширину карточки и отступ', () => {
    render(<CardSlider><div>Карточка</div><div>Другая карточка</div></CardSlider>)
    const track = screen.getByRole('region', { name: 'Лента карточек' })
    const scrollBy = vi.fn()
    track.scrollBy = scrollBy
    track.style.columnGap = '24px'
    vi.spyOn(track.firstElementChild!, 'getBoundingClientRect').mockReturnValue({ width: 300 } as DOMRect)
    setDimensions(track, 1000, 600, 0)
    fireEvent(window, new Event('resize'))

    fireEvent.click(screen.getByRole('button', { name: 'Следующие карточки' }))
    expect(scrollBy).toHaveBeenCalledWith({ left: 324, behavior: 'smooth' })
    setDimensions(track, 1000, 600, 200)
    fireEvent.scroll(track)
    fireEvent.click(screen.getByRole('button', { name: 'Предыдущие карточки' }))
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -324, behavior: 'smooth' })
  })

  it('обновляет стрелки после прокрутки и при изменении размеров', () => {
    render(<CardSlider><div>Карточка</div></CardSlider>)
    const track = screen.getByRole('region', { name: 'Лента карточек' })
    setDimensions(track, 1000, 600, 0)
    fireEvent(window, new Event('resize'))
    expect(screen.queryByRole('button', { name: 'Предыдущие карточки' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Следующие карточки' })).toBeInTheDocument()

    setDimensions(track, 1000, 600, 400)
    fireEvent.scroll(track)
    expect(screen.getByRole('button', { name: 'Предыдущие карточки' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Следующие карточки' })).not.toBeInTheDocument()

    setDimensions(track, 1000, 1000, 0)
    fireEvent(window, new Event('resize'))
    expect(screen.queryByRole('button', { name: 'Предыдущие карточки' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Следующие карточки' })).not.toBeInTheDocument()
  })
})
