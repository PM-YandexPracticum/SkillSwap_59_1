import type { SkillType, User } from '@/shared/types'

export type TypeFilterValue = SkillType | 'all'

export type GenderFilterValue = User['gender'] | 'all'

export type FilterOption<T extends string> = {
  value: T
  label: string
}
