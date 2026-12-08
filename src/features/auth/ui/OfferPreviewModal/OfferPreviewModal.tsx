import { useId } from 'react'

import { SkillCard } from '@/entities/skill'
import type { SkillCardProps } from '@/entities/skill'
import { Button } from '@/shared/ui/Button'
import { Modal } from '@/shared/ui/Modal'

import styles from './OfferPreviewModal.module.css'

type OfferPreviewModalProps = Pick<
  SkillCardProps,
  'title' | 'description' | 'images' | 'categoryName' | 'subcategoryName'
> & {
  isOpen: boolean
  onClose: () => void
  onEdit: () => void
  onDone: () => void
  isSubmitting?: boolean
  error?: string | null
  isEditDisabled?: boolean
}

export function OfferPreviewModal({
  isOpen,
  onClose,
  onEdit,
  onDone,
  isSubmitting = false,
  error = null,
  isEditDisabled = false,
  title,
  description,
  images,
  categoryName,
  subcategoryName,
}: OfferPreviewModalProps) {
  const titleId = useId()

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className={styles.modal}
      aria-labelledby={titleId}
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          Ваше предложение
        </h2>
        <p className={styles.subtitle}>
          Пожалуйста, проверьте и подтвердите правильность данных
        </p>
      </div>

      <SkillCard
        unstyled
        title={title}
        description={description}
        images={images}
        categoryName={categoryName}
        subcategoryName={subcategoryName}
        mainActions={
          <>
            <Button
              className={styles.editButton}
              label="Редактировать"
              mode="secondary"
              iconName="edit"
              iconPosition="right"
              onClick={onEdit}
              isDisabled={isSubmitting || isEditDisabled}
            />
            <Button
              className={styles.doneButton}
              label={isSubmitting ? 'Сохранение...' : 'Готово'}
              mode="primary"
              onClick={onDone}
              isDisabled={isSubmitting}
            />
          </>
        }
      />

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </Modal>
  )
}
