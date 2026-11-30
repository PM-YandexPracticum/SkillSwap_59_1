import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { SkillCard } from './SkillCard'
import type { SkillCardProps } from './SkillCard'

vi.mock('swiper/react', () => ({
  Swiper: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="swiper">{children}</div>
  ),
  SwiperSlide: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="swiper-slide">{children}</div>
  ),
}))

vi.mock('swiper/modules', () => ({
  Navigation: () => null,
  Pagination: () => null,
}))

vi.mock('swiper/css', () => ({}))
vi.mock('swiper/css/navigation', () => ({}))
vi.mock('swiper/css/pagination', () => ({}))

const getDefaultProps = (): SkillCardProps => ({
  title: 'Портретная фотография',
  description: 'Поделюсь опытом съёмки портретов в естественном свете.',
  images: ['/images/skill-1.jpg', '/images/skill-2.jpg', '/images/skill-3.jpg'],
  categoryName: 'Творчество и искусство',
  subcategoryName: 'Фотография',
  isLiked: false,
  isExchangeOffered: false,
  onLikeClick: vi.fn(),
  onExchangeClick: vi.fn(),
})

describe('SkillCard', () => {
  let defaultProps: SkillCardProps

  beforeEach(() => {
    vi.clearAllMocks()
    defaultProps = getDefaultProps()
  })

  it('отображает заголовок', () => {
    render(<SkillCard {...defaultProps} />)
    expect(screen.getByText('Портретная фотография')).toBeInTheDocument()
  })

  it('отображает категорию и подкатегорию через слэш', () => {
    render(<SkillCard {...defaultProps} />)
    expect(
      screen.getByText('Творчество и искусство / Фотография'),
    ).toBeInTheDocument()
  })

  it('отображает описание', () => {
    render(<SkillCard {...defaultProps} />)
    expect(
      screen.getByText('Поделюсь опытом съёмки портретов в естественном свете.'),
    ).toBeInTheDocument()
  })

  it('отображает слайдер с переданными изображениями', () => {
    render(<SkillCard {...defaultProps} />)

    const slides = screen.getAllByTestId('swiper-slide')
    expect(slides).toHaveLength(3)

    const images = screen.getAllByRole('img')
    expect(images).toHaveLength(3)
    expect(images[0]).toHaveAttribute('src', defaultProps.images[0])
    expect(images[1]).toHaveAttribute('src', defaultProps.images[1])
    expect(images[2]).toHaveAttribute('src', defaultProps.images[2])
  })

  it('корректно работает с пустым массивом изображений', () => {
    render(<SkillCard {...defaultProps} images={[]} />)
    expect(screen.getByTestId('swiper')).toBeInTheDocument()
    expect(screen.queryAllByTestId('swiper-slide')).toHaveLength(0)
    expect(screen.queryAllByRole('img')).toHaveLength(0)
  })

  it('отображает незакрашенное сердечко', () => {
    render(<SkillCard {...defaultProps} isLiked={false} />)
    const button = screen.getByRole('button', { name: 'Лайк' })

    expect(button.querySelector('use')).toHaveAttribute(
      'href',
      expect.stringMatching(/#icon-heart$/),
    )
  })

  it('отображает закрашенное сердечко', () => {
    render(<SkillCard {...defaultProps} isLiked={true} />)
    const button = screen.getByRole('button', { name: 'Лайк' })

    expect(button.querySelector('use')).toHaveAttribute(
      'href',
      expect.stringMatching(/#icon-heart-filled$/),
    )
  })

  it('вызывает onLikeClick при клике по сердечку', async () => {
    const user = userEvent.setup()

    render(<SkillCard {...defaultProps} />)
    await user.click(screen.getByRole('button', { name: 'Лайк' }))

    expect(defaultProps.onLikeClick).toHaveBeenCalledTimes(1)
  })

  it('в неактивном состоянии отображает "Предложить обмен" без иконки часов', () => {
    render(<SkillCard {...defaultProps} isExchangeOffered={false} />)
    const button = screen.getByRole('button', { name: 'Предложить обмен' })

    expect(button).toBeInTheDocument()
    expect(button.querySelector('use[href*="icon-clock"]')).not.toBeInTheDocument()
  })

  it('в активном состоянии отображает "Обмен предложен" с иконкой часов', () => {
    render(<SkillCard {...defaultProps} isExchangeOffered={true} />)
    const button = screen.getByRole('button', { name: 'Обмен предложен' })

    expect(button).toBeInTheDocument()
    expect(button.querySelector('use')).toHaveAttribute(
      'href',
      expect.stringMatching(/#icon-clock$/),
    )
  })

  it('вызывает onExchangeClick при клике', async () => {
    const user = userEvent.setup()

    render(<SkillCard {...defaultProps} />)
    await user.click(screen.getByRole('button', { name: 'Предложить обмен' }))

    expect(defaultProps.onExchangeClick).toHaveBeenCalledTimes(1)
  })

  it('вызывает onExchangeClick даже в состоянии "Обмен предложен"', async () => {
    const user = userEvent.setup()

    render(<SkillCard {...defaultProps} isExchangeOffered={true} />)
    await user.click(screen.getByRole('button', { name: 'Обмен предложен' }))

    expect(defaultProps.onExchangeClick).toHaveBeenCalledTimes(1)
  })

  it('отображает кнопку "Поделиться"', () => {
    render(<SkillCard {...defaultProps} />)
    expect(screen.getByRole('button', { name: 'Поделиться' })).toBeInTheDocument()
  })

  it('отображает кнопку "Больше"', () => {
    render(<SkillCard {...defaultProps} />)
    expect(screen.getByRole('button', { name: 'Больше' })).toBeInTheDocument()
  })
})