import { useState, type FormEvent } from 'react'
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
  onSubmit: (values: ProfileFormValues) => void
}

const genderOptions = [
  { value: 'мужской', label: 'Мужской' },
  { value: 'женский', label: 'Женский' },
  { value: 'не указан', label: 'Не указан' },
]

export function ProfileForm({ user, cities, onSubmit }: ProfileFormProps) {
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
    setValues((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(values)
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.fields}>
        <div className={styles.emailGroup}>
          <FormInput
            label="Почта"
            type="email"
            value={values.email}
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
          onChange={(event) => handleChange('name', event.target.value)}
          editable
        />

        <div className={styles.row}>
          <DateInput
            label="Дата рождения"
            value={values.birthDate}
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
          onChange={(value) => handleChange('cityId', value)}
          searchable
        />

        <Textarea
          label="О себе"
          value={values.about}
          onChange={(event) => handleChange('about', event.target.value)}
          editable
        />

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
