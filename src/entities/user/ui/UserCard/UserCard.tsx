import { Tag } from '@/shared/ui/Tag'
import { Button } from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/Icon'
import styles from './UserCard.module.css'

type UserCardTag = {
  id: string
  label: string
  color: string
}

export type UserCardProps = {
  avatarUrl: string | null
  name: string
  subtitle: string
  teachTag: UserCardTag
  learnTags: UserCardTag[]
  likesCount: number
  isLiked: boolean
  onLikeClick: () => void
  onDetailsClick: () => void
}

const MAX_VISIBLE_LEARN_TAGS = 2

export function UserCard({
  avatarUrl,
  name,
  subtitle,
  teachTag,
  learnTags,
  likesCount,
  isLiked,
  onLikeClick,
  onDetailsClick,
}: UserCardProps) {
  const visibleLearnTags = learnTags.slice(0, MAX_VISIBLE_LEARN_TAGS)
  const hiddenLearnTagsCount = learnTags.length - visibleLearnTags.length

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        {avatarUrl ? (
          <img className={styles.avatar} src={avatarUrl} alt={`Аватар пользователя ${name}`} />
        ) : (
          <div className={styles.avatarPlaceholder} aria-hidden="true" />
        )}

        <div className={styles.userInfo}>
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>

        <div className={styles.likes}>
          <button
            className={styles.likeButton}
            type="button"
            aria-label="Нравится"
            aria-pressed={isLiked}
            onClick={onLikeClick}
          >
            <Icon name={isLiked ? 'heart-filled' : 'heart'} className={styles.heartIcon} />
          </button>
          <span className={styles.likesCount}>{likesCount}</span>
        </div>
      </header>

      <section className={styles.skillSection}>
        <h4 className={styles.sectionTitle}>Может научить:</h4>

        <div className={styles.tags}>
          <Tag label={teachTag.label} variant="skill" color={teachTag.color} />
        </div>
      </section>

      <section className={styles.skillSection}>
        <h4 className={styles.sectionTitle}>Хочет научиться:</h4>

        <div className={styles.tags}>
          {visibleLearnTags.map((tag) => (
            <Tag key={tag.id} label={tag.label} variant="skill" color={tag.color} />
          ))}

          {hiddenLearnTagsCount > 0 && <Tag label={`+${hiddenLearnTagsCount}`} variant="counter" />}
        </div>
      </section>

      <Button
        label="Подробнее"
        mode="primary"
        className={styles.detailsButton}
        onClick={onDetailsClick}
      />
    </article>
  )
}
