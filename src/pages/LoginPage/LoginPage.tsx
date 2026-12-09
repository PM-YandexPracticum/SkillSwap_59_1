import { LoginForm } from '@/features/auth/ui/LoginForm'
import { InfoPanel } from '@/shared/ui/InfoPanel'
import lightBulb from '@/shared/assets/images/light-bulb.svg'
import styles from './LoginPage.module.css'

export default function LoginPage() {
  return (
    <div className={styles.page}>
      <LoginForm />
      <InfoPanel
        image={lightBulb}
        title="С возвращением в SkillSwap!"
        description="Обменивайтесь знаниями и навыками с другими людьми"
      />
    </div>
  )
}
