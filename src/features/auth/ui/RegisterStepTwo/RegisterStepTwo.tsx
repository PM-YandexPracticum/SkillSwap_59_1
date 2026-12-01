import type { FormEvent } from 'react'
import { Controller, useForm } from 'react-hook-form'
import * as yup from 'yup'

import { selectCities } from '@/entities/city'
import { useAppSelector } from '@/store/hooks'
import type { User } from '@/shared/types'

import { AvatarUpload } from '@/shared/ui/AvatarUpload'
import { Button } from '@/shared/ui/Button'
import { DateInput } from '@/shared/ui/DateInput'
import { FormInput } from '@/shared/ui/FormInput'
import { Select } from '@/shared/ui/Select'
import { LearnSkillsPicker } from '../LearnSkillsPicker'

import styles from './RegisterStepTwo.module.css'

export type RegisterStepTwoValues = Pick<
  User,
  | 'name'
  | 'birthDate'
  | 'gender'
  | 'cityId'
  | 'avatarUrl'
  | 'wantsToLearn'
>

interface RegisterStepTwoProps {
  defaultValues: RegisterStepTwoValues
  onSubmit: (values: RegisterStepTwoValues) => void
  onBack: (values: RegisterStepTwoValues) => void
}

const genderOptions = [
  { value: 'не указан', label: 'Не указан' },
  { value: 'мужской', label: 'Мужской' },
  { value: 'женский', label: 'Женский' },
]

const schema: yup.ObjectSchema<RegisterStepTwoValues> = yup.object({
  name: yup
    .string()
    .trim()
    .required('Введите имя'),

  birthDate: yup
    .string()
    .required('Укажите дату рождения'),

  gender: yup
    .mixed<User['gender']>()
    .oneOf(['не указан', 'мужской', 'женский'])
    .defined(),

  cityId: yup
    .string()
    .required('Выберите город'),

  avatarUrl: yup
    .string()
    .nullable()
    .defined(),

  wantsToLearn: yup
    .array()
    .of(yup.string().required())
    .min(1, 'Выберите хотя бы один навык')
    .required(),
})

export function RegisterStepTwo({
  defaultValues,
  onSubmit,
  onBack,
}: RegisterStepTwoProps) {
  const cities = useAppSelector(selectCities)

  const cityOptions = cities.map((city) => ({
    value: city.id,
    label: city.name,
  }))

  const {
    register,
    control,
    getValues,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<RegisterStepTwoValues>({
    defaultValues,
  })

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()
    clearErrors()

    try {
      const values = await schema.validate(getValues(), {
        abortEarly: false,
      })

      onSubmit(values)
    } catch (error) {
      if (!(error instanceof yup.ValidationError)) throw error

      error.inner.forEach((validationError) => {
        if (!validationError.path) return

        setError(
          validationError.path as keyof RegisterStepTwoValues,
          {
            type: 'validation',
            message: validationError.message,
          }
        )
      })
    }
  }

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={handleSubmit}
    >
      <div className={styles.avatar}>
        <Controller
          name="avatarUrl"
          control={control}
          render={({ field }) => (
            <AvatarUpload
              type="register"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </div>

      <div className={styles.fields}>
        <FormInput
          label="Имя"
          placeholder="Введите ваше имя"
          autoComplete="given-name"
          error={errors.name?.message}
          {...register('name')}
        />

        <div className={styles.row}>
          <Controller
            name="birthDate"
            control={control}
            render={({ field, fieldState }) => (
              <DateInput
                label="Дата рождения"
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />

          <Controller
            name="gender"
            control={control}
            render={({ field }) => (
              <Select
                label="Пол"
                options={genderOptions}
                {...field}
              />
            )}
          />
        </div>

        <Controller
          name="cityId"
          control={control}
          render={({ field, fieldState }) => (
            <Select
              label="Город"
              placeholder="Не указан"
              options={cityOptions}
              searchable
              error={fieldState.error?.message}
              {...field}
            />
          )}
        />

        <Controller
          name="wantsToLearn"
          control={control}
          render={({ field, fieldState }) => (
            <LearnSkillsPicker
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
      </div>

      <div className={styles.actions}>
        <Button
          label="Назад"
          mode="secondary"
          type="button"
          onClick={() => onBack(getValues())}
        />

        <Button
          label="Продолжить"
          type="submit"
          onClick={() => {}}
        />
      </div>
    </form>
  )
}
