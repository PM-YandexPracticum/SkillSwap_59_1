import type { SkillTypeFilter, GenderFilter } from '@/features/filters'

export type TypeFilterValue = SkillTypeFilter

export type GenderFilterValue = GenderFilter

export type FilterOption<T extends string> = {
  value: T
  label: string
}
