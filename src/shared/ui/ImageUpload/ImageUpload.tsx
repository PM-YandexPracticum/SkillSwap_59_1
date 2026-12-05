import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import cn from 'classnames'

import { Button } from '../Button'

import styles from './ImageUpload.module.css'

const MAX_TOTAL_SIZE = 1.5 * 1024 * 1024

const ERROR_TOTAL_SIZE = 'Изображения не должны превышать в сумме 1,5 МБ'
const ERROR_NOT_IMAGE = 'Можно загружать только изображения'
const ERROR_SOME_NOT_IMAGE = 'Часть файлов пропущена: можно загружать только изображения'
const ERROR_READ = 'Не удалось прочитать файл'

type ImageItem = {
  id: number
  name: string
  size: number
  dataUrl: string
}

type ImageUploadProps = {
  onChange: (images: string[]) => void
  className?: string
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

const sumSize = (files: { size: number }[]) => files.reduce((total, file) => total + file.size, 0)

function GalleryAddIcon() {
  return (
    <svg
      className={styles.selectIcon}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M7.206 8.84a2.557 2.557 0 1 1 0-5.115 2.557 2.557 0 0 1 0 5.115Zm0-3.72a1.163 1.163 0 1 0 0 2.325 1.163 1.163 0 0 0 0-2.325Z"
        fill="currentColor"
      />
      <path
        d="M12.788 20H7.208C2.158 20 0 17.842 0 12.792V7.212C0 2.162 2.158.005 7.208.005h3.72a.698.698 0 0 1 0 1.395h-3.72C2.92 1.4 1.395 2.925 1.395 7.212v5.58c0 4.288 1.525 5.813 5.813 5.813h5.58c4.287 0 5.812-1.525 5.812-5.813V8.142a.698.698 0 0 1 1.395 0v4.65C20 17.842 17.838 20 12.788 20Z"
        fill="currentColor"
      />
      <path
        d="M1.32 17.164a.698.698 0 0 1-.39-1.275l4.585-3.078c1.004-.67 2.39-.595 3.301.177l.307.27c.465.4 1.255.4 1.711 0l3.869-3.32c.986-.846 2.54-.846 3.534 0l1.516 1.302a.698.698 0 1 1-.911 1.06l-1.516-1.302c-.465-.4-1.255-.4-1.711 0l-3.869 3.32c-.986.846-2.54.846-3.534 0l-.307-.27c-.428-.363-1.135-.4-1.609-.075L1.72 17.052a.7.7 0 0 1-.4.112Z"
        fill="currentColor"
      />
      <path d="M13 3.5h6M16 .5v6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

export function ImageUpload({ onChange, className }: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [items, setItems] = useState<ImageItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Актуальный список и вес файлов, которые ещё читаются: обработчики асинхронные
  const itemsRef = useRef<ImageItem[]>([])
  const pendingSizeRef = useRef(0)
  const nextIdRef = useRef(1)

  const updateItems = (next: ImageItem[]) => {
    itemsRef.current = next
    setItems(next)
    onChange(next.map((item) => item.dataUrl))
  }

  const addFiles = async (files: File[]) => {
    const images = files.filter((file) => file.type.startsWith('image/'))

    if (images.length === 0) {
      if (files.length > 0) setError(ERROR_NOT_IMAGE)
      return
    }

    const batchSize = sumSize(images)

    if (sumSize(itemsRef.current) + pendingSizeRef.current + batchSize > MAX_TOTAL_SIZE) {
      setError(ERROR_TOTAL_SIZE)
      return
    }

    setError(images.length < files.length ? ERROR_SOME_NOT_IMAGE : null)
    pendingSizeRef.current += batchSize

    try {
      const dataUrls = await Promise.all(images.map(readAsDataUrl))
      const added = images.map((file, index) => ({
        id: nextIdRef.current++,
        name: file.name,
        size: file.size,
        dataUrl: dataUrls[index],
      }))

      updateItems([...itemsRef.current, ...added])
    } catch {
      setError(ERROR_READ)
    } finally {
      pendingSizeRef.current -= batchSize
    }
  }

  const handleSelectClick = () => {
    setError(null)
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    // FileList живой: копируем файлы до сброса значения, чтобы можно было выбрать тот же файл снова
    const files = Array.from(e.target.files ?? [])

    e.target.value = ''
    void addFiles(files)
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragging(false)
    }
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    void addFiles(Array.from(e.dataTransfer.files))
  }

  const handleRemove = (id: number) => {
    setError(null)
    updateItems(itemsRef.current.filter((item) => item.id !== id))
  }

  return (
    <div className={cn(styles.wrapper, className)}>
      <div
        className={cn(styles.zone, isDragging && styles.zoneActive)}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <p className={styles.caption}>Перетащите или выберите изображения навыка</p>

        <button type="button" className={styles.selectButton} onClick={handleSelectClick}>
          <GalleryAddIcon />
          Выбрать изображения
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={handleFileChange}
        />
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {items.length > 0 && (
        <ul className={styles.list} aria-label="Выбранные изображения">
          {items.map((item, index) => (
            <li key={item.id} className={styles.item}>
              <span className={styles.name}>
                {index + 1}. {item.name}
              </span>
              <Button
                className={styles.removeButton}
                label={`Удалить ${item.name}`}
                mode="icon"
                iconName="close"
                isLabelHidden
                onClick={() => handleRemove(item.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
