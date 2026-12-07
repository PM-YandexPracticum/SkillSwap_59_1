import { useState, useRef } from 'react'

import { Avatar } from '../Avatar/Avatar'
import { Button } from '../Button'
import cn from 'classnames'

import styles from './AvatarUpload.module.css'
import { Icon } from '../Icon'

const MAX_FILE_SIZE = 1024 * 1024

type AvatarUploadProps = {
  type?: 'register' | 'profile'
  value: string | null
  onChange: (dataUrl: string) => void
}

export function AvatarUpload({ type, value, onChange }: AvatarUploadProps) {
  const isProfile = type === 'profile'
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  const handleClick = () => {
    setError(null)
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    e.target.value = ''

    if (!file) return

    if (file.size > MAX_FILE_SIZE) {
      setError('Файл слишком большой, максимум 1 МБ')
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      onChange(reader.result as string)
      setError(null)
    }

    reader.readAsDataURL(file)
  }

  return (
    <div className={styles.wrapper}>
      <Avatar
        src={value}
        alt="Аватар пользователя"
        size={isProfile ? 'l' : 's'}
        placeholder={
          isProfile ? undefined : <Icon name="avatar-register" className={styles.registerAvatar} />
        }
      />

      <Button
        className={cn(
          styles.uploadButton,
          isProfile ? styles.uploadButtonProfile : styles.uploadButtonAdd,
        )}
        label="Загрузить фото"
        mode="icon"
        iconName={isProfile ? 'gallery-edit' : 'add'}
        isLabelHidden
        onClick={handleClick}
      />
      <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleFileChange} />
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
