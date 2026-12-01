import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Modal } from './Modal'

describe('Modal', () => {
  it('отображает содержимое и атрибуты доступности', () => {
    render(
      <Modal isOpen onClose={vi.fn()}>
        Содержимое модального окна
      </Modal>,
    )

    const dialog = screen.getByRole('dialog')

    expect(dialog).toHaveTextContent('Содержимое модального окна')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
  })

  it('не отображается в закрытом состоянии', () => {
    render(
      <Modal isOpen={false} onClose={vi.fn()}>
        Содержимое
      </Modal>,
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('вызывает onClose при нажатии Escape', () => {
    const onClose = vi.fn()
    render(
      <Modal isOpen onClose={onClose}>
        Содержимое
      </Modal>,
    )

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('вызывает onClose при клике по фону', () => {
    const onClose = vi.fn()
    render(
      <Modal isOpen onClose={onClose}>
        Содержимое
      </Modal>,
    )

    fireEvent.click(screen.getByRole('dialog').parentElement!)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('не закрывается при клике внутри карточки', () => {
    const onClose = vi.fn()
    render(
      <Modal isOpen onClose={onClose}>
        <button>Кнопка</button>
      </Modal>,
    )

    fireEvent.click(screen.getByRole('dialog'))
    fireEvent.click(screen.getByRole('button'))

    expect(onClose).not.toHaveBeenCalled()
  })

  it('переносит и восстанавливает фокус', () => {
    const onClose = vi.fn()
    render(<button>Открыть</button>)
    const trigger = screen.getByRole('button')
    trigger.focus()

    const { rerender } = render(
      <Modal isOpen onClose={onClose}>
        Содержимое
      </Modal>,
    )

    expect(screen.getByRole('dialog')).toHaveFocus()

    rerender(
      <Modal isOpen={false} onClose={onClose}>
        Содержимое
      </Modal>,
    )

    expect(trigger).toHaveFocus()
  })

  it('блокирует прокрутку и восстанавливает её после закрытия', () => {
    const previousOverflow = document.body.style.overflow
    const { unmount } = render(
      <Modal isOpen onClose={vi.fn()}>
        Содержимое
      </Modal>,
    )

    expect(document.body.style.overflow).toBe('hidden')

    unmount()

    expect(document.body.style.overflow).toBe(previousOverflow)
  })

  it('удерживает фокус внутри модального окна', () => {
    const rects = vi
      .spyOn(HTMLElement.prototype, 'getClientRects')
      .mockReturnValue([{ width: 100, height: 30 }] as unknown as DOMRectList)

    try {
      render(
        <Modal isOpen onClose={vi.fn()}>
          <button>Первая</button>
          <button>Последняя</button>
        </Modal>,
      )

      const first = screen.getByRole('button', { name: 'Первая' })
      const last = screen.getByRole('button', { name: 'Последняя' })

      last.focus()
      fireEvent.keyDown(last, { key: 'Tab' })
      expect(first).toHaveFocus()

      fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })
      expect(last).toHaveFocus()
    } finally {
      rects.mockRestore()
    }
  })
})
