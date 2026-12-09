import { Tag } from '@/shared/ui/Tag'
import { Button } from '@/shared/ui/Button'
import styles from './UserCard.module.css'
import { Avatar } from '@/shared/ui/Avatar'
import cn from 'classnames'

type UserCardTag = {
  id: string
  label: string
  color: string
}

export type UserCardProps = {
  avatarUrl: string | null
  name: string
  subtitle: string
  description?: string
  variant?: 'catalog' | 'skill'
  teachTag: UserCardTag
  learnTags: UserCardTag[]
  likesCount: number
  isLiked: boolean
  isExchangeProposed?: boolean
  showLikeButton?: boolean
  showDetailsButton?: boolean
  onLikeClick: () => void
  onDetailsClick: () => void
}

const MAX_VISIBLE_LEARN_TAGS = 2

export function UserCard({
  avatarUrl,
  name,
  subtitle,
  description,
  variant = 'catalog',
  teachTag,
  learnTags,
  likesCount,
  isLiked,
  isExchangeProposed = false,
  showLikeButton = true,
  showDetailsButton = true,
  onLikeClick,
  onDetailsClick,
}: UserCardProps) {
  const visibleLearnTags = learnTags.slice(0, MAX_VISIBLE_LEARN_TAGS)
  const hiddenLearnTagsCount = learnTags.length - visibleLearnTags.length

  return (
    <article
      className={cn(styles.card, {
        [styles.cardSkill]: variant === 'skill',
      })}
    >
      <header className={styles.header}>
        <Avatar src={avatarUrl} alt={`Аватар пользователя ${name}`} size="m" />

        <div
          className={cn(styles.userInfo, {
            [styles.userInfoWithLikes]: showLikeButton,
          })}
        >
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>

        {showLikeButton && (
          <div className={styles.likes}>
            <Button
              label="Нравится"
              mode="icon"
              iconName={isLiked ? 'heart-filled' : 'heart'}
              isLabelHidden
              aria-pressed={isLiked}
              onClick={onLikeClick}
            />
            <span className={styles.likesCount}>{likesCount}</span>
          </div>
        )}
      </header>

      {description && <p className={styles.description}>{description}</p>}

      <section className={styles.skillSection}>
        <h4 className={styles.sectionTitle}>Может научить{variant === 'catalog' ? ':' : ''}</h4>

        <div className={styles.tags}>
          <Tag label={teachTag.label} variant="skill" color={teachTag.color} />
        </div>
      </section>

      <section className={styles.skillSection}>
        <h4 className={styles.sectionTitle}>Хочет научиться{variant === 'catalog' ? ':' : ''}</h4>

        <div className={styles.tags}>
          {visibleLearnTags.map((tag) => (
            <Tag key={tag.id} label={tag.label} variant="skill" color={tag.color} />
          ))}

          {hiddenLearnTagsCount > 0 && <Tag label={`+${hiddenLearnTagsCount}`} variant="counter" />}
        </div>
      </section>

      {showDetailsButton && (
        <Button
          label={isExchangeProposed ? 'Обмен предложен' : 'Подробнее'}
          mode={isExchangeProposed ? 'secondary' : 'primary'}
          iconName={isExchangeProposed ? 'clock' : undefined}
          iconPosition="left"
          isDisabled={isExchangeProposed}
          className={styles.detailsButton}
          onClick={onDetailsClick}
        />
      )}
    </article>
  )
}
