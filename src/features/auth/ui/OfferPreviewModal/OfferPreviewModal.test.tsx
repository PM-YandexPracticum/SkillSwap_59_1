import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { OfferPreviewModal } from './OfferPreviewModal'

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

const getDefaultProps = () => ({
  isOpen: true,
  onClose: vi.fn(),
  onEdit: vi.fn(),
  onDone: vi.fn(),
  title: 'Рисование акварелью',
  description:
    'Научу основам рисунка, работе с акварелью и помогу не бояться чистого листа.',
  images: ['/images/watercolor-1.jpg', '/images/watercolor-2.jpg', '/images/watercolor-3.jpg'],
  categoryName: 'Творчество и искусство',
  subcategoryName: 'Рисование и иллюстрации',
})

describe('OfferPreviewModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('отображает заголовок, подзаголовок и данные навыка', () => {
    const props = getDefaultProps()

    render(<OfferPreviewModal {...props} />)

    expect(screen.getByRole('heading', { name: 'Ваше предложение' })).toBeInTheDocument()

    expect(
      screen.getByText('Пожалуйста, проверьте и подтвердите правильность данных'),
    ).toBeInTheDocument()

    expect(screen.getByText(props.title)).toBeInTheDocument()
    expect(
      screen.getByText(`${props.categoryName} / ${props.subcategoryName}`),
    ).toBeInTheDocument()
    expect(screen.getByText(props.description)).toBeInTheDocument()

    const slides = screen.getAllByTestId('swiper-slide')
    expect(slides).toHaveLength(props.images.length)
    expect(screen.getAllByRole('img')[0]).toHaveAttribute('src', props.images[0])
  })

  it('сообщает наружу о клике по кнопке «Редактировать»', async () => {
    const user = userEvent.setup()
    const props = getDefaultProps()

    render(<OfferPreviewModal {...props} />)

    await user.click(screen.getByRole('button', { name: 'Редактировать' }))

    expect(props.onEdit).toHaveBeenCalledTimes(1)
    expect(props.onDone).not.toHaveBeenCalled()
  })

  it('сообщает наружу о клике по кнопке «Готово»', async () => {
    const user = userEvent.setup()
    const props = getDefaultProps()

    render(<OfferPreviewModal {...props} />)

    await user.click(screen.getByRole('button', { name: 'Готово' }))

    expect(props.onDone).toHaveBeenCalledTimes(1)
    expect(props.onEdit).not.toHaveBeenCalled()
  })

  it('имеет доступное имя, соответствующее заголовку', () => {
    render(<OfferPreviewModal {...getDefaultProps()} />)

    expect(screen.getByRole('dialog')).toHaveAccessibleName('Ваше предложение')
  })

  it('закрывается по Escape и клику по фону', () => {
    const props = getDefaultProps()

    render(<OfferPreviewModal {...props} />)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(props.onClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('dialog').parentElement!)
    expect(props.onClose).toHaveBeenCalledTimes(2)
  })

  it('не отображается в закрытом состоянии', () => {
    render(<OfferPreviewModal {...getDefaultProps()} isOpen={false} />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
