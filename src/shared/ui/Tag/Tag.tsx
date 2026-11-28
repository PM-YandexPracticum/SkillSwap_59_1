import type { ReactNode } from 'react'
import styles from './Tag.module.css'

type TagProps =
  | {
      label: string
      variant: 'skill'
      color: string
      children?: ReactNode
    }
  | {
      label: string
      variant: 'counter'
      color?: never
      children?: never
    }

export function Tag(props: TagProps) {
  const { label, variant, children } = props

  const style = variant === 'skill' ? { backgroundColor: props.color } : undefined

  return (
    <div className={`${styles.tag} ${styles[variant]}`} style={style}>
      <span>{label}</span>
      {children}
    </div>
  )
}
