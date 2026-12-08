
import { useState, type ReactNode } from 'react'

import avatarPlaceholder from '../../assets/icons/avatar-placeholder.svg'
import styles from './Avatar.module.css'

interface AvatarProps {
  src: string | null
  alt: string
  placeholder?: ReactNode
  size?: 's' | 'm' | 'l'
}

export function Avatar({
  src,
  alt,
  size = 'm',
  placeholder,
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  const showPlaceholder = !src || failedSrc === src

  const handleError = () => {
    setFailedSrc(src ?? null)
  }

  return (
  <div className={`${styles.avatar} ${styles[size]}`}>
    {showPlaceholder && placeholder ? (
      placeholder
    ) : (
      <img
        src={showPlaceholder ? avatarPlaceholder : src}
        alt={showPlaceholder ? '' : alt}
        className={styles.image}
        onError={showPlaceholder ? undefined : handleError}
      />
    )}
  </div>
)
}
