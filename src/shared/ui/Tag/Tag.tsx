import styles from './Tag.module.css'

type TagProps = {
  label: string
  variant: 'skill' | 'counter'
  color?: string
  children?: React.ReactNode
}

export function Tag({ label, variant, color, children }: TagProps) {
  return (
    <div
      className={`${styles.tag} ${styles[variant]}`}
      style={color ? { backgroundColor: color } : undefined}
    >
      <span>{label}</span>
      {children}
    </div>
  )
}
