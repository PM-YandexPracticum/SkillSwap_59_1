import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { selectUsers } from '@/entities/user'
import { ROUTES } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'
import { FormInput } from '@/shared/ui/FormInput'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { login } from '../../model/authSlice'
import styles from './LoginForm.module.css'

interface LoginFormValues {
  email: string
  password: string
}

interface LoginLocationState {
  from?: string
}

const INVALID_CREDENTIALS_ERROR = 'Email или пароль введен неверно'

export function LoginForm() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const users = useAppSelector(selectUsers)
  const [authError, setAuthError] = useState<string | null>(null)
  const { register, handleSubmit } = useForm<LoginFormValues>()

  const state = location.state as LoginLocationState | null
  const from = state?.from ?? ROUTES.HOME

  const onSubmit = (values: LoginFormValues) => {
    const email = values.email.trim().toLowerCase()
    const user = users.find(
      (candidate) => candidate.email.trim().toLowerCase() === email,
    )

    if (!user || user.password !== values.password) {
      setAuthError(INVALID_CREDENTIALS_ERROR)
      return
    }

    setAuthError(null)
    dispatch(login({ id: user.id, name: user.name, email: user.email }))
    navigate(from, { replace: true })
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className={styles.socialButtons}>
        <Button className={styles.socialButton} mode="secondary" iconName="google" label="Продолжить с Google" onClick={() => {}} />
        <Button className={styles.socialButton} mode="secondary" iconName="apple" label="Продолжить с Apple" onClick={() => {}} />
      </div>
      <div className={styles.divider}>или</div>
      <div className={styles.fields}>
        <FormInput label="Email" type="email" placeholder="Введите email" autoComplete="email" {...register('email')} />
        <FormInput label="Пароль" type="password" placeholder="Введите пароль" autoComplete="current-password" {...register('password')} />
      </div>
      {authError && (
        <p role="alert" className={styles.error}>
          {authError}
        </p>
      )}
      <Button className={styles.submit} label="Войти" type="submit" onClick={() => {}} />
      <Link className={styles.register} to={ROUTES.REGISTER} state={state}>Зарегистрироваться</Link>
    </form>
  )
}
