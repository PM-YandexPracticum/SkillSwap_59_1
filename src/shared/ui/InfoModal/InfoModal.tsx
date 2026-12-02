import { useId } from 'react'
import type { ReactNode } from 'react'
import { Modal } from '../Modal'
import { Button } from '../Button'
import styles from './InfoModal.module.css'

type InfoModalProps = {
  isOpen: boolean
  onClose: () => void
  icon: ReactNode
  title: string
  text: string
  size?: 'compact' | 'large'
}

export const InfoModal = ({
  isOpen,
  onClose,
  icon,
  title,
  text,
  size = 'compact',
}: InfoModalProps) => {
  const titleId = useId()

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className={`${styles.modal} ${size === 'large' ? styles.large : ''}`}
      aria-labelledby={titleId}
    >
      <div className={styles.icon} aria-hidden="true">
        {icon}
      </div>

      <div className={styles.content}>
        <div className={styles.textBlock}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <p className={styles.text}>{text}</p>
        </div>

        <Button
          label="Готово"
          mode="primary"
          onClick={onClose}
          className={styles.button}
        />
      </div>
    </Modal>
  )
}
