import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { UserCard } from './UserCard'
import type { UserCardProps } from './UserCard'

const defaultProps: UserCardProps = {
  avatarUrl: '/images/avatars/user_1.jpg',
  name: 'Олег',
  subtitle: 'Москва, 57 лет',
  teachTag: {
    id: 'subcategory_photography',
    label: 'Фотография',
    color: '#F7E7F2',
  },
  learnTags: [
    {
      id: 'subcategory_team-management',
      label: 'Управление командой',
      color: '#EEE7F7',
    },
    {
      id: 'subcategory_english',
      label: 'Английский',
      color: '#EBE5C5',
    },
    {
      id: 'subcategory_exam-preparation',
      label: 'Подготовка к экзаменам',
      color: '#EBE5C5',
    },
    {
      id: 'subcategory_decor-and-diy',
      label: 'Декор и DIY',
      color: '#F7E7F2',
    },
    {
      id: 'subcategory_marketing-and-advertising',
      label: 'Маркетинг и реклама',
      color: '#EEE7F7',
    },
  ],
  likesCount: 12,
  isLiked: false,
  onLikeClick: () => {},
  onDetailsClick: () => {},
}

describe('UserCard', () => {
  it('отображает имя, подзаголовок и количество лайков', () => {
    render(<UserCard {...defaultProps} />)

    expect(screen.getByText('Олег')).toBeInTheDocument()
    expect(screen.getByText('Москва, 57 лет')).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
  })

  it('отображает аватар пользователя', () => {
    render(<UserCard {...defaultProps} />)

    expect(
      screen.getByRole('img', {
        name: 'Аватар пользователя Олег',
      }),
    ).toHaveAttribute('src', defaultProps.avatarUrl)
  })


  it('отображает описание пользователя, если оно передано', () => {
    const description = 'Увлекаюсь фотографией и люблю путешествовать.'

    render(<UserCard {...defaultProps} description={description} />)

    expect(screen.getByText(description)).toBeInTheDocument()
  })

  it('не отображает описание, если оно не передано', () => {
    render(<UserCard {...defaultProps} />)

    expect(screen.getAllByRole('paragraph')).toHaveLength(1)
  })

  it('не отображает описание при пустой строке', () => {
    render(<UserCard {...defaultProps} description="" />)

    expect(screen.getAllByRole('paragraph')).toHaveLength(1)
  })

  it('отображает навык преподавания', () => {
    render(<UserCard {...defaultProps} />)

    expect(screen.getByText('Фотография')).toBeInTheDocument()
  })

  it('не отображает теги обучения при пустом массиве', () => {
    render(<UserCard {...defaultProps} learnTags={[]} />)

    defaultProps.learnTags.forEach((tag) => {
      expect(screen.queryByText(tag.label)).not.toBeInTheDocument()
    })

    expect(screen.queryByText(/^\+\d+$/)).not.toBeInTheDocument()
  })

  it('отображает два тега обучения без счётчика', () => {
    render(<UserCard {...defaultProps} learnTags={defaultProps.learnTags.slice(0, 2)} />)

    expect(screen.getByText('Управление командой')).toBeInTheDocument()
    expect(screen.getByText('Английский')).toBeInTheDocument()
    expect(screen.queryByText(/^\+\d+$/)).not.toBeInTheDocument()
  })

  it('отображает первые два тега и счётчик +3 при пяти навыках', () => {
    render(<UserCard {...defaultProps} />)

    expect(screen.getByText('Управление командой')).toBeInTheDocument()
    expect(screen.getByText('Английский')).toBeInTheDocument()
    expect(screen.getByText('+3')).toBeInTheDocument()

    defaultProps.learnTags.slice(2).forEach((tag) => {
      expect(screen.queryByText(tag.label)).not.toBeInTheDocument()
    })
  })

  it('отображает незакрашенное сердечко', () => {
    render(<UserCard {...defaultProps} isLiked={false} />)

    const button = screen.getByRole('button', { name: 'Нравится' })

    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(button.querySelector('use')).toHaveAttribute(
      'href',
      expect.stringMatching(/#icon-heart$/),
    )
  })

  it('отображает закрашенное сердечко', () => {
    render(<UserCard {...defaultProps} isLiked={true} />)

    const button = screen.getByRole('button', { name: 'Нравится' })

    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button.querySelector('use')).toHaveAttribute(
      'href',
      expect.stringMatching(/#icon-heart-filled$/),
    )
  })

  it('вызывает onLikeClick при клике по сердечку', async () => {
    const user = userEvent.setup()
    const onLikeClick = vi.fn()

    render(<UserCard {...defaultProps} onLikeClick={onLikeClick} />)

    await user.click(screen.getByRole('button', { name: 'Нравится' }))

    expect(onLikeClick).toHaveBeenCalledTimes(1)
  })

  it('скрывает сердечко и количество лайков при showLikeButton=false', () => {
    render(<UserCard {...defaultProps} showLikeButton={false} />)

    expect(screen.queryByRole('button', { name: 'Нравится' })).not.toBeInTheDocument()
    expect(screen.queryByText('12')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Подробнее' })).toBeInTheDocument()
  })

  it('скрывает кнопку Подробнее при showDetailsButton=false', () => {
    render(<UserCard {...defaultProps} showDetailsButton={false} />)

    expect(screen.queryByRole('button', { name: 'Подробнее' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Нравится' })).toBeInTheDocument()
  })

  it('отображает обе кнопки по умолчанию', () => {
    render(<UserCard {...defaultProps} />)

    expect(screen.getByRole('button', { name: 'Нравится' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Подробнее' })).toBeInTheDocument()
  })

  it('отображает карточку с описанием без обеих кнопок', () => {
    const description = 'Увлекаюсь фотографией.'

    render(
      <UserCard
        {...defaultProps}
        description={description}
        showLikeButton={false}
        showDetailsButton={false}
      />,
    )

    expect(screen.getByText(description)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Нравится' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Подробнее' })).not.toBeInTheDocument()
    expect(screen.queryByText('12')).not.toBeInTheDocument()
  })

  it('отображает заголовки каталога по умолчанию', () => {
    render(<UserCard {...defaultProps} />)

    expect(screen.getByRole('heading', { name: 'Может научить:' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Хочет научиться:' })).toBeInTheDocument()
  })

  it('отображает заголовки каталога при variant=catalog', () => {
    render(<UserCard {...defaultProps} variant="catalog" />)

    expect(screen.getByRole('heading', { name: 'Может научить:' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Хочет научиться:' })).toBeInTheDocument()
  })

  it('отображает заголовки без двоеточий при variant=skill', () => {
    render(<UserCard {...defaultProps} variant="skill" />)

    expect(screen.getByRole('heading', { name: 'Может научить' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Хочет научиться' })).toBeInTheDocument()
  })

  it('вызывает onDetailsClick при клике по кнопке Подробнее', async () => {
    const user = userEvent.setup()
    const onDetailsClick = vi.fn()

    render(<UserCard {...defaultProps} onDetailsClick={onDetailsClick} />)

    await user.click(screen.getByRole('button', { name: 'Подробнее' }))

    expect(onDetailsClick).toHaveBeenCalledTimes(1)
  })
})
