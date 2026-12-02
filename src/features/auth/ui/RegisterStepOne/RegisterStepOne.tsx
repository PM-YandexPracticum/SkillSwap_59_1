import { type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import * as yup from 'yup'
import { selectUsers } from '@/entities/user'
import { useAppSelector } from '@/store/hooks'
import { ROUTES } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'
import { FormInput } from '@/shared/ui/FormInput'
import styles from './RegisterStepOne.module.css'

export interface RegisterStepOneValues {
  email: string
  password: string
}

interface RegisterStepOneProps {
  defaultValues?: RegisterStepOneValues
  onSubmit: (values: RegisterStepOneValues) => void
}

const SHORT_PASSWORD_HINT = 'Пароль должен содержать не менее 8 знаков'
const STRONG_PASSWORD_HINT = 'Надежный'
const EMAIL_IN_USE_ERROR = 'Email уже используется'

const schema = yup.object({
  email: yup
    .string()
    .required('Введите email')
    .email('Введите корректный email'),
  password: yup
    .string()
    .required('Введите пароль')
    .min(8, SHORT_PASSWORD_HINT),
})

export function RegisterStepOne({ onSubmit, defaultValues }: RegisterStepOneProps) {
  const users = useAppSelector(selectUsers)
  const {
    register,
    getValues,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<RegisterStepOneValues>({
    defaultValues,
  })

  const passwordHint =
    (watch('password') ?? '').length < 8
      ? SHORT_PASSWORD_HINT
      : STRONG_PASSWORD_HINT

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearErrors()

    try {
      const values = await schema.validate(getValues(), { abortEarly: false })
      const email = values.email.trim()

      if (
        users.some(
          (user) => user.email.trim().toLowerCase() === email.toLowerCase(),
        )
      ) {
        setError('email', {
          type: 'manual',
          message: EMAIL_IN_USE_ERROR,
        })
        return
      }

      onSubmit({ email, password: values.password })
    } catch (error) {
      if (!(error instanceof yup.ValidationError)) {
        throw error
      }

      error.inner.forEach((validationError) => {
        if (!validationError.path) {
          return
        }

        setError(validationError.path as keyof RegisterStepOneValues, {
          type: 'validation',
          message: validationError.message,
        })
      })
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.socialButtons}>
        <Button
          className={styles.socialButton}
          mode="secondary"
          iconName="google"
          label="Продолжить с Google"
          onClick={() => {}}
        />
        <Button
          className={styles.socialButton}
          mode="secondary"
          iconName="apple"
          label="Продолжить с Apple"
          onClick={() => {}}
        />
      </div>

      <div className={styles.divider}>или</div>

      <div className={styles.fields}>
        <FormInput
          label="Email"
          type="email"
          placeholder="petrov@mail.ru"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <FormInput
          label="Пароль"
          type="password"
          placeholder="Придумайте надежный пароль"
          autoComplete="new-password"
          hint={passwordHint}
          error={errors.password?.message}
          {...register('password')}
        />
      </div>

      <Button className={styles.submit} label="Далее" type="submit" onClick={() => {}} />

      <Link className={styles.loginLink} to={ROUTES.LOGIN}>
        Уже есть аккаунт? Войти
      </Link>
    </form>
  )
}
