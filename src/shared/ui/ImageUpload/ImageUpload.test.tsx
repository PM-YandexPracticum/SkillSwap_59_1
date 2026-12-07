import { useState } from 'react'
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

// Файл с настоящим содержимым: вес выбранных ранее изображений считается по их data URL
const createRealFile = (name: string, size: number) =>
  new File([new Uint8Array(size)], name, { type: 'image/png' })

// data URL «выбранного ранее» изображения заданного веса (base64 кодирует 3 байта в 4 символа)
const createDataUrl = (size: number) =>
  `data:image/png;base64,${'A'.repeat(Math.ceil(size / 3) * 4)}`

const getInput = (container: HTMLElement) =>
  container.querySelector('input[type="file"]') as HTMLInputElement

const getZone = () => screen.getByText('Перетащите или выберите изображения навыка').parentElement!

// Обёртка хранит список, как это делает страница регистрации
function renderUpload(initialValue: string[] = []) {
  const onChange = vi.fn()

  function Controlled() {
    const [value, setValue] = useState(initialValue)

    return (
      <ImageUpload
        value={value}
        onChange={(images) => {
          onChange(images)
          setValue(images)
        }}
      />
    )
  }

  const { container } = render(<Controlled />)

  return { container, onChange }
}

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
    render(<ImageUpload value={[]} onChange={vi.fn()} />)

    expect(screen.getByText('Перетащите или выберите изображения навыка')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Выбрать изображения' })).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('вызывает onChange со списком data URL при выборе нескольких изображений', async () => {
    const { container, onChange } = renderUpload()

    await userEvent.upload(getInput(container), [createFile('one.png'), createFile('two.png')])

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1))

    const images = onChange.mock.calls[0][0] as string[]

    expect(images).toHaveLength(2)
    images.forEach((image) => expect(image).toMatch(/^data:image\/png;base64,/))
  })

  it('принимает изображения, перетащенные в зону', async () => {
    const { onChange } = renderUpload()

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
    const user = userEvent.setup({ applyAccept: false })
    const { container, onChange } = renderUpload()

    await user.upload(getInput(container), createFile('doc.pdf', 1024, 'application/pdf'))

    expect(await screen.findByRole('alert')).toHaveTextContent('Можно загружать только изображения')
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('пропускает не изображения и добавляет остальные файлы', async () => {
    const { onChange } = renderUpload()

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
    const { container, onChange } = renderUpload()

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
    const { container, onChange } = renderUpload()

    await userEvent.upload(getInput(container), createRealFile('first.png', MB))
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1))

    await userEvent.upload(getInput(container), createRealFile('second.png', MB))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Изображения не должны превышать в сумме 1,5 МБ',
    )
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })

  it('принимает изображения общим весом ровно 1,5 МБ', async () => {
    const { container, onChange } = renderUpload()

    await userEvent.upload(getInput(container), createFile('limit.png', 1.5 * MB))

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('показывает номер и название каждого выбранного изображения', async () => {
    const { container } = renderUpload()

    await userEvent.upload(getInput(container), [createFile('cat.png'), createFile('dog.png')])

    const items = await screen.findAllByRole('listitem')

    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('1. cat.png')
    expect(items[1]).toHaveTextContent('2. dog.png')
  })

  it('сохраняет названия файлов с одинаковым содержимым', async () => {
    const { container } = renderUpload()

    // содержимое у обоих файлов одинаковое, значит, и data URL совпадают
    await userEvent.upload(getInput(container), [createFile('a.png'), createFile('b.png')])

    const items = await screen.findAllByRole('listitem')

    expect(items[0]).toHaveTextContent('1. a.png')
    expect(items[1]).toHaveTextContent('2. b.png')

    await userEvent.click(screen.getByRole('button', { name: 'Удалить a.png' }))

    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('1. b.png')
  })

  it('удаляет изображение по крестику и передаёт обновлённый список', async () => {
    const { container, onChange } = renderUpload()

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
    const { container, onChange } = renderUpload()

    await userEvent.upload(getInput(container), createFile('cat.png'))
    await userEvent.click(await screen.findByRole('button', { name: 'Удалить cat.png' }))

    expect(onChange).toHaveBeenLastCalledWith([])
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('кнопка выбора доступна с клавиатуры и по Enter открывает выбор файлов', async () => {
    const user = userEvent.setup()

    render(<ImageUpload value={[]} onChange={vi.fn()} />)

    await user.tab()

    const button = screen.getByRole('button', { name: 'Выбрать изображения' })

    expect(button).toHaveFocus()

    await user.keyboard('{Enter}')

    expect(clickSpy).toHaveBeenCalledTimes(1)
  })
})

describe('ImageUpload: значение из пропса value', () => {
  const restored = [createDataUrl(1024), createDataUrl(2048)]

  it('показывает переданные изображения в списке', () => {
    render(<ImageUpload value={restored} onChange={vi.fn()} />)

    const items = screen.getAllByRole('listitem')

    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('1. Изображение 1')
    expect(items[1]).toHaveTextContent('2. Изображение 2')
  })

  it('обновляет список, когда меняется value', () => {
    const { rerender } = render(<ImageUpload value={[]} onChange={vi.fn()} />)

    expect(screen.queryByRole('list')).not.toBeInTheDocument()

    rerender(<ImageUpload value={restored} onChange={vi.fn()} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(2)

    rerender(<ImageUpload value={[]} onChange={vi.fn()} />)

    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('восстанавливает список после возврата на шаг, когда компонент показан заново', async () => {
    const user = userEvent.setup()

    function Steps() {
      const [value, setValue] = useState<string[]>([])
      const [isStepVisible, setIsStepVisible] = useState(true)

      return (
        <>
          <button onClick={() => setIsStepVisible(false)}>Назад</button>
          <button onClick={() => setIsStepVisible(true)}>Продолжить</button>
          {isStepVisible && <ImageUpload value={value} onChange={setValue} />}
        </>
      )
    }

    const { container } = render(<Steps />)

    await user.upload(getInput(container), [createFile('cat.png'), createFile('dog.png')])
    await screen.findAllByRole('listitem')

    await user.click(screen.getByRole('button', { name: 'Назад' }))

    expect(screen.queryByRole('list')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Продолжить' }))

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('удаляет переданное изображение и отдаёт остальные через onChange', async () => {
    const onChange = vi.fn()

    render(<ImageUpload value={restored} onChange={onChange} />)

    await userEvent.click(screen.getByRole('button', { name: 'Удалить Изображение 1' }))

    expect(onChange).toHaveBeenCalledWith([restored[1]])
  })

  it('добавляет новые изображения к переданным', async () => {
    const onChange = vi.fn()
    const { container } = render(<ImageUpload value={restored} onChange={onChange} />)

    await userEvent.upload(getInput(container), createFile('new.png'))

    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1))

    const images = onChange.mock.calls[0][0] as string[]

    expect(images).toHaveLength(3)
    expect(images.slice(0, 2)).toEqual(restored)
    expect(images[2]).toMatch(/^data:image\/png;base64,/)
  })

  it('учитывает вес переданных изображений при проверке лимита', async () => {
    const onChange = vi.fn()
    const { container } = render(<ImageUpload value={[createDataUrl(MB)]} onChange={onChange} />)

    await userEvent.upload(getInput(container), createFile('second.png', MB))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Изображения не должны превышать в сумме 1,5 МБ',
    )
    expect(onChange).not.toHaveBeenCalled()
  })
})
