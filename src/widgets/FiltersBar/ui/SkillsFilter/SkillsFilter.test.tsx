import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'

import type { Category } from '@/shared/types'
import { SkillsFilter } from './SkillsFilter'

const categories: Category[] = [
  {
    id: 'category_business',
    name: 'Бизнес и карьера',
    color: '#EEE7F7',
    icon: 'briefcase',
    subcategories: [
      { id: 'sub_team', name: 'Управление командой' },
      { id: 'sub_marketing', name: 'Маркетинг и реклама' },
      { id: 'sub_sales', name: 'Продажи и переговоры' },
    ],
  },
  {
    id: 'category_languages',
    name: 'Иностранные языки',
    color: '#E7F2F7',
    icon: 'globe',
    subcategories: [
      { id: 'sub_english', name: 'Английский' },
      { id: 'sub_german', name: 'Немецкий' },
    ],
  },
]

const businessIds = ['sub_team', 'sub_marketing', 'sub_sales']

// Обёртка хранит выбор, как это будет делать родитель (FiltersBar)
function setup(initialSelected: string[] = []) {
  const onChange = vi.fn()

  function Harness() {
    const [selected, setSelected] = useState(initialSelected)

    return (
      <SkillsFilter
        options={categories}
        value={selected}
        onChange={(ids) => {
          onChange(ids)
          setSelected(ids)
        }}
      />
    )
  }

  render(<Harness />)

  return { onChange, user: userEvent.setup() }
}

const getCategory = (name: string) => screen.getByRole('checkbox', { name })
const getToggle = (name: string, action: 'Развернуть' | 'Свернуть' = 'Развернуть') =>
  screen.getByRole('button', { name: `${action} категорию «${name}»` })

describe('SkillsFilter: связь между уровнями', () => {
  it('без выбранных навыков категории не отмечены', () => {
    setup()

    expect(getCategory('Бизнес и карьера')).not.toBeChecked()
    expect(getCategory('Бизнес и карьера')).not.toBePartiallyChecked()
    expect(getCategory('Иностранные языки')).not.toBeChecked()
  })

  it('отметили категорию - отмечаются все её подкатегории', async () => {
    const { onChange, user } = setup()

    await user.click(getCategory('Бизнес и карьера'))

    expect(onChange).toHaveBeenCalledWith(businessIds)
    expect(getCategory('Бизнес и карьера')).toBeChecked()

    await user.click(getToggle('Бизнес и карьера'))

    for (const name of ['Управление командой', 'Маркетинг и реклама', 'Продажи и переговоры']) {
      expect(screen.getByRole('checkbox', { name })).toBeChecked()
    }
  })

  it('сняли категорию - снимаются все её подкатегории, чужие остаются', async () => {
    const { onChange, user } = setup([...businessIds, 'sub_english'])

    await user.click(getCategory('Бизнес и карьера'))

    expect(onChange).toHaveBeenCalledWith(['sub_english'])
    expect(getCategory('Бизнес и карьера')).not.toBeChecked()
    expect(getCategory('Иностранные языки')).toBePartiallyChecked()
  })

  it('отметили часть подкатегорий - у категории состояние indeterminate', async () => {
    const { onChange, user } = setup()

    await user.click(getToggle('Бизнес и карьера'))
    await user.click(screen.getByRole('checkbox', { name: 'Управление командой' }))

    expect(onChange).toHaveBeenCalledWith(['sub_team'])
    expect(getCategory('Бизнес и карьера')).toBePartiallyChecked()
    expect(getCategory('Бизнес и карьера')).not.toBeChecked()
  })

  it('отметили все подкатегории - категория полностью отмечена', async () => {
    const { onChange, user } = setup()

    await user.click(getToggle('Иностранные языки'))
    await user.click(screen.getByRole('checkbox', { name: 'Английский' }))
    await user.click(screen.getByRole('checkbox', { name: 'Немецкий' }))

    expect(onChange).toHaveBeenLastCalledWith(['sub_english', 'sub_german'])
    expect(getCategory('Иностранные языки')).toBeChecked()
    expect(getCategory('Иностранные языки')).not.toBePartiallyChecked()
  })

  it('сняли одну из всех подкатегорий - категория снова indeterminate', async () => {
    const { onChange, user } = setup(['sub_english', 'sub_german'])

    await user.click(getToggle('Иностранные языки'))
    await user.click(screen.getByRole('checkbox', { name: 'Немецкий' }))

    expect(onChange).toHaveBeenCalledWith(['sub_english'])
    expect(getCategory('Иностранные языки')).toBePartiallyChecked()
  })

  it('клик по частично отмеченной категории отмечает все подкатегории без дублей', async () => {
    const { onChange, user } = setup(['sub_marketing'])

    await user.click(getCategory('Бизнес и карьера'))

    const result = onChange.mock.calls[0][0] as string[]

    expect([...result].sort()).toEqual([...businessIds].sort())
    expect(getCategory('Бизнес и карьера')).toBeChecked()
  })

  it('показывает отметки из пропсов', () => {
    setup(['sub_team', 'sub_english', 'sub_german'])

    expect(getCategory('Бизнес и карьера')).toBePartiallyChecked()
    expect(getCategory('Иностранные языки')).toBeChecked()
  })
})

describe('SkillsFilter: раскрытие категорий', () => {
  it('по умолчанию подкатегории скрыты', () => {
    setup()

    expect(screen.queryByRole('checkbox', { name: 'Управление командой' })).not.toBeInTheDocument()
    expect(getToggle('Бизнес и карьера')).toHaveAttribute('aria-expanded', 'false')
  })

  it('стрелка раскрывает и сворачивает категорию', async () => {
    const { user } = setup()

    await user.click(getToggle('Бизнес и карьера'))

    expect(screen.getByRole('checkbox', { name: 'Управление командой' })).toBeInTheDocument()
    expect(getToggle('Бизнес и карьера', 'Свернуть')).toHaveAttribute('aria-expanded', 'true')

    await user.click(getToggle('Бизнес и карьера', 'Свернуть'))

    expect(screen.queryByRole('checkbox', { name: 'Управление командой' })).not.toBeInTheDocument()
  })

  it('категории раскрываются независимо друг от друга', async () => {
    const { user } = setup()

    await user.click(getToggle('Иностранные языки'))

    expect(screen.getByRole('checkbox', { name: 'Английский' })).toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: 'Управление командой' })).not.toBeInTheDocument()
  })

  it('сворачивание не сбрасывает выбор', async () => {
    const { user } = setup()

    await user.click(getToggle('Иностранные языки'))
    await user.click(screen.getByRole('checkbox', { name: 'Английский' }))
    await user.click(getToggle('Иностранные языки', 'Свернуть'))

    expect(getCategory('Иностранные языки')).toBePartiallyChecked()
  })

  it('клик по стрелке не меняет выбор', async () => {
    const { onChange, user } = setup()

    await user.click(getToggle('Бизнес и карьера'))

    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('SkillsFilter: кнопка «Все категории»', () => {
  it('отображается и пока ничего не делает', async () => {
    const { onChange, user } = setup()

    await user.click(screen.getByRole('button', { name: 'Все категории' }))

    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getAllByRole('checkbox')).toHaveLength(categories.length)
  })
})
