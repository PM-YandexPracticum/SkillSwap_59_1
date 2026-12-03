import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { InfoModal } from './InfoModal'
import { Icon } from '../Icon'

const props = {
  isOpen: true,
  onClose: vi.fn(),
  icon: <Icon name="done" />,
  title: 'Ваше предложение создано',
  text: 'Теперь вы можете предложить обмен',
}

describe('InfoModal', () => {
  it('отображает переданные заголовок, текст и иконку', () => {
    render(<InfoModal {...props} />)

    expect(screen.getByRole('heading', { name: props.title }))
      .toBeInTheDocument()
    expect(screen.getByText(props.text)).toBeInTheDocument()

    const icon = screen.getByRole('dialog').querySelector('svg use')

    expect(icon).toHaveAttribute(
      'href',
      expect.stringContaining('#icon-done'),
    )
  })

  it('вызывает onClose при клике на кнопку Готово', () => {
    const onClose = vi.fn()

    render(<InfoModal {...props} onClose={onClose} />)

    fireEvent.click(screen.getByRole('button', { name: 'Готово' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('вызывает onClose при нажатии Escape', () => {
    const onClose = vi.fn()

    render(<InfoModal {...props} onClose={onClose} />)

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('не отображается в закрытом состоянии', () => {
    render(<InfoModal {...props} isOpen={false} />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('имеет доступное имя, соответствующее заголовку', () => {
    render(<InfoModal {...props} />)

    expect(screen.getByRole('dialog')).toHaveAccessibleName(props.title)
  })
})
