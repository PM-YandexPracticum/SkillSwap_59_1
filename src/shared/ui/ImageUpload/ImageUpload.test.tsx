import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ImageUpload } from './ImageUpload'

const MB = 1024 * 1024

// Размер подменяем, чтобы не создавать в памяти настоящие мегабайты
const createFile = (name: string, size = 1024, type = 'image/png') => {
  const file = new File(['a'], name, { type })

  Object.defineProperty(file, 'size', { value: size })

  return file
}

const getInput = (container: HTMLElement) =>
  container.querySelector('input[type="file"]') as HTMLInputElement

const getZone = () => screen.getByText('Перетащите или выберите изображения навыка').parentElement!

describe('ImageUpload', () => {
  let clickSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {})
  })

  afterEach(() => {
    clickSpy.mockRestore()
    vi.restoreAllMocks()
  })

  it('показывает подпись зоны и кнопку выбора изображений', () => {
    render(<ImageUpload onChange={vi.fn()} />)

    expect(screen.getByText('Перетащите или выберите изображения навыка')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Выбрать изображения' })).toBeInTheDocument()
  })

  it('вызывает onChange со списком data URL при выборе нескольких изображений', async () => {
    const onChange = vi.fn()
    const { container } = render(<ImageUpload onChange={onChange} />)

    await userEvent.upload(getInput(container), [createFile('one.png'), createFile('two.png')])

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1))

    const images = onChange.mock.calls[0][0] as string[]

    expect(images).toHaveLength(2)
    images.forEach((image) => expect(image).toMatch(/^data:image\/png;base64,/))
  })

  it('принимает изображения, перетащенные в зону', async () => {
    const onChange = vi.fn()

    render(<ImageUpload onChange={onChange} />)

    fireEvent.drop(getZone(), {
      dataTransfer: {
        files: [createFile('dropped.png'), createFile('dropped.jpg', 2048, 'image/jpeg')],
      },
    })

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1))

    const images = onChange.mock.calls[0][0] as string[]

    expect(images).toHaveLength(2)
    expect(images[1]).toMatch(/^data:image\/jpeg;base64,/)
  })

  it('не принимает файлы, которые не являются изображениями', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup({ applyAccept: false })
    const { container } = render(<ImageUpload onChange={onChange} />)

    await user.upload(getInput(container), createFile('doc.pdf', 1024, 'application/pdf'))

    expect(await screen.findByRole('alert')).toHaveTextContent('Можно загружать только изображения')
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('пропускает не изображения и добавляет остальные файлы', async () => {
    const onChange = vi.fn()

    render(<ImageUpload onChange={onChange} />)

    fireEvent.drop(getZone(), {
      dataTransfer: {
        files: [createFile('doc.pdf', 1024, 'application/pdf'), createFile('ok.png')],
      },
    })

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1))

    expect(onChange.mock.calls[0][0]).toHaveLength(1)
    expect(screen.getByRole('alert')).toHaveTextContent('Часть файлов пропущена')
  })

  it('показывает ошибку и не вызывает onChange, если суммарный вес больше 1,5 МБ', async () => {
    const onChange = vi.fn()
    const { container } = render(<ImageUpload onChange={onChange} />)

    await userEvent.upload(getInput(container), [
      createFile('big-1.png', MB),
      createFile('big-2.png', MB),
    ])

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Изображения не должны превышать в сумме 1,5 МБ',
    )
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('учитывает вес уже выбранных изображений', async () => {
    const onChange = vi.fn()
    const { container } = render(<ImageUpload onChange={onChange} />)

    await userEvent.upload(getInput(container), createFile('first.png', MB))
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1))

    await userEvent.upload(getInput(container), createFile('second.png', MB))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Изображения не должны превышать в сумме 1,5 МБ',
    )
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })

  it('принимает изображения общим весом ровно 1,5 МБ', async () => {
    const onChange = vi.fn()
    const { container } = render(<ImageUpload onChange={onChange} />)

    await userEvent.upload(getInput(container), createFile('limit.png', 1.5 * MB))

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('показывает номер и название каждого выбранного изображения', async () => {
    const { container } = render(<ImageUpload onChange={vi.fn()} />)

    await userEvent.upload(getInput(container), [createFile('cat.png'), createFile('dog.png')])

    const items = await screen.findAllByRole('listitem')

    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('1. cat.png')
    expect(items[1]).toHaveTextContent('2. dog.png')
  })

  it('удаляет изображение по крестику и передаёт обновлённый список', async () => {
    const onChange = vi.fn()
    const { container } = render(<ImageUpload onChange={onChange} />)

    await userEvent.upload(getInput(container), [createFile('cat.png'), createFile('dog.png')])
    await screen.findAllByRole('listitem')

    const removeButton = screen.getByRole('button', { name: 'Удалить cat.png' })

    expect(removeButton).toHaveAttribute('type', 'button')

    await userEvent.click(removeButton)

    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange.mock.calls[1][0]).toHaveLength(1)

    const items = screen.getAllByRole('listitem')

    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('1. dog.png')
    expect(screen.queryByRole('button', { name: 'Удалить cat.png' })).not.toBeInTheDocument()
  })

  it('после удаления последнего изображения передаёт пустой список', async () => {
    const onChange = vi.fn()
    const { container } = render(<ImageUpload onChange={onChange} />)

    await userEvent.upload(getInput(container), createFile('cat.png'))
    await userEvent.click(await screen.findByRole('button', { name: 'Удалить cat.png' }))

    expect(onChange).toHaveBeenLastCalledWith([])
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('кнопка выбора доступна с клавиатуры и по Enter открывает выбор файлов', async () => {
    const user = userEvent.setup()

    render(<ImageUpload onChange={vi.fn()} />)

    await user.tab()

    const button = screen.getByRole('button', { name: 'Выбрать изображения' })

    expect(button).toHaveFocus()

    await user.keyboard('{Enter}')

    expect(clickSpy).toHaveBeenCalledTimes(1)
  })
})
