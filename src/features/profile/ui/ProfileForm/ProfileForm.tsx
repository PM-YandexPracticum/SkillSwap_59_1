import { useState, type FormEvent } from 'react'
import * as yup from 'yup'
import type { City, User } from '@/shared/types'
import { FormInput } from '@/shared/ui/FormInput'
import { DateInput } from '@/shared/ui/DateInput'
import { Select } from '@/shared/ui/Select'
import { Textarea } from '@/shared/ui/Textarea'
import { AvatarUpload } from '@/shared/ui/AvatarUpload'
import { Button } from '@/shared/ui/Button'
import styles from './ProfileForm.module.css'

export interface ProfileFormValues {
  email: string
  name: string
  birthDate: string
  gender: User['gender']
  cityId: string
  about: string
  avatarUrl: string | null
}

export interface ProfileFormProps {
  user: User
  cities: City[]
  onSubmit: (values: ProfileFormValues) => void | Promise<void>
}

const schema = yup.object({
  email: yup.string().trim().required('Введите email').email('Введите корректный email'),
  name: yup.string().trim().required('Введите имя'),
  birthDate: yup.string().required('Укажите дату рождения'),
  cityId: yup.string().required('Выберите город'),
})

const genderOptions = [
  { value: 'мужской', label: 'Мужской' },
  { value: 'женский', label: 'Женский' },
  { value: 'не указан', label: 'Не указан' },
]

export function ProfileForm({ user, cities, onSubmit }: ProfileFormProps) {
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileFormValues, string>>>({})
  const [saveError, setSaveError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [values, setValues] = useState<ProfileFormValues>({
    email: user.email,
    name: user.name,
    birthDate: user.birthDate,
    gender: user.gender,
    cityId: user.cityId,
    about: user.about ?? '',
    avatarUrl: user.avatarUrl,
  })

  const cityOptions = cities.map((city) => ({
    value: city.id,
    label: city.name,
  }))

  const handleChange = <K extends keyof ProfileFormValues>(
    field: K,
    value: ProfileFormValues[K],
  ) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    setSaveError('')
    setValues((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving) return
    setErrors({})
    setSaveError('')
    try {
      const validated = await schema.validate(values, { abortEarly: false })
      setIsSaving(true)
      await onSubmit({ ...values, email: validated.email, name: validated.name })
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const nextErrors: Partial<Record<keyof ProfileFormValues, string>> = {}
        error.inner.forEach((item) => {
          const field = item.path as keyof ProfileFormValues | undefined
          if (field && !nextErrors[field]) nextErrors[field] = item.message
        })
        setErrors(nextErrors)
      } else if (error === 'Email уже используется') {
        setErrors({ email: error })
      } else {
        setSaveError('Не удалось сохранить изменения. Попробуйте ещё раз')
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.fields}>
        <div className={styles.emailGroup}>
          <FormInput
            label="Почта"
            type="email"
            value={values.email}
            error={errors.email}
            onChange={(event) => handleChange('email', event.target.value)}
            editable
          />

          <Button
            label="Изменить пароль"
            mode="link"
            className={styles.passwordLink}
            onClick={() => {}}
          />
        </div>

        <FormInput
          label="Имя"
          value={values.name}
          error={errors.name}
          onChange={(event) => handleChange('name', event.target.value)}
          editable
        />

        <div className={styles.row}>
          <DateInput
            label="Дата рождения"
            value={values.birthDate}
            error={errors.birthDate}
            onChange={(value) => handleChange('birthDate', value)}
          />

          <Select
            label="Пол"
            options={genderOptions}
            value={values.gender}
            onChange={(value) => handleChange('gender', value as User['gender'])}
          />
        </div>

        <Select
          label="Город"
          options={cityOptions}
          value={values.cityId}
          error={errors.cityId}
          onChange={(value) => handleChange('cityId', value)}
          searchable
        />

        <Textarea
          label="О себе"
          value={values.about}
          onChange={(event) => handleChange('about', event.target.value)}
          editable
        />

        {saveError && <p role="alert" className={styles.saveError}>{saveError}</p>}
        <Button label="Сохранить" type="submit" className={styles.saveButton} onClick={() => {}} />
      </div>

      <div className={styles.avatar}>
        <AvatarUpload
          type="profile"
          value={values.avatarUrl}
          onChange={(value) => handleChange('avatarUrl', value)}
        />
      </div>
    </form>
  )
}
