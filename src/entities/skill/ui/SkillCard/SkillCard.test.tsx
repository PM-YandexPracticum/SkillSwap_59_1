import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { SkillCard } from './SkillCard'
import type { SkillCardProps } from './SkillCard'
import { Button } from '@/shared/ui/Button'
import styles from './SkillCard.module.css'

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
    expect(screen.getByText('Творчество и искусство / Фотография')).toBeInTheDocument()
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

  it('отображает переданную основную кнопку и вызывает её обработчик', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()

    render(
      <SkillCard
        {...defaultProps}
        mainActions={<Button label="Предложить обмен" onClick={onClick} />}
      />,
    )

    const button = screen.getByRole('button', { name: 'Предложить обмен' })
    expect(button.closest(`.${styles.mainActions}`)).toBeInTheDocument()
    await user.click(button)

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('отображает переданные дополнительные кнопки и вызывает обработчик', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()

    render(
      <SkillCard
        {...defaultProps}
        additionalActions={
          <>
            <Button label="Лайк" mode="icon" iconName="heart" isLabelHidden onClick={onClick} />
            <Button
              label="Поделиться"
              mode="icon"
              iconName="share"
              isLabelHidden
              onClick={vi.fn()}
            />
            <Button
              label="Больше"
              mode="icon"
              iconName="more-square"
              isLabelHidden
              onClick={vi.fn()}
            />
          </>
        }
      />,
    )

    const button = screen.getByRole('button', { name: 'Лайк' })
    expect(button.closest(`.${styles.additionalActions}`)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Поделиться' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Больше' })).toBeInTheDocument()

    await user.click(button)

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('отображает основные и дополнительные кнопки одновременно', () => {
    render(
      <SkillCard
        {...defaultProps}
        mainActions={<Button label="Предложить обмен" onClick={vi.fn()} />}
        additionalActions={<Button label="Лайк" onClick={vi.fn()} />}
      />,
    )

    expect(screen.getByRole('button', { name: 'Предложить обмен' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Лайк' })).toBeInTheDocument()
  })

  it('не отображает блоки действий, если они не переданы', () => {
    const { container } = render(<SkillCard {...defaultProps} />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(container.querySelector(`.${styles.mainActions}`)).not.toBeInTheDocument()
    expect(container.querySelector(`.${styles.additionalActions}`)).not.toBeInTheDocument()
  })

  it('применяет внешнее оформление по умолчанию', () => {
    const { container } = render(<SkillCard {...defaultProps} />)

    expect(container.firstElementChild).toHaveClass(styles.wrapper, styles.styled)
  })

  it('отключает внешнее оформление при unstyled', () => {
    const { container } = render(
      <SkillCard
        {...defaultProps}
        unstyled
        mainActions={
          <>
            <Button label="Редактировать" onClick={vi.fn()} />
            <Button label="Готово" onClick={vi.fn()} />
          </>
        }
      />,
    )

    expect(container.firstElementChild).toHaveClass(styles.wrapper)
    expect(container.firstElementChild).not.toHaveClass(styles.styled)
    expect(screen.getByText(defaultProps.title)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Редактировать' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Готово' })).toBeInTheDocument()
  })
})
