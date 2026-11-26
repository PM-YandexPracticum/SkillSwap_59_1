import { Link } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'
import { FormInput } from '@/shared/ui/FormInput'
import styles from './LoginForm.module.css'

export function LoginForm() {
  return (
    <form className={styles.form} noValidate onSubmit={(event) => event.preventDefault()}>
      <div className={styles.socialButtons}>
        <Button className={styles.socialButton} mode="secondary" iconName="google" label="Продолжить с Google" onClick={() => {}} />
        <Button className={styles.socialButton} mode="secondary" iconName="apple" label="Продолжить с Apple" onClick={() => {}} />
      </div>
      <div className={styles.divider}>или</div>
      <div className={styles.fields}>
        <FormInput label="Email" type="email" name="email" placeholder="Введите email" autoComplete="email" />
        <FormInput label="Пароль" type="password" name="password" placeholder="Введите пароль" autoComplete="current-password" />
      </div>
      <Button className={styles.submit} label="Войти" type="submit" onClick={() => {}} />
      <Link className={styles.register} to={ROUTES.REGISTER}>Зарегистрироваться</Link>
    </form>
  )
}
