import type { FormEvent } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import * as yup from 'yup'

import { selectCategories } from '@/entities/skill'
import type { Skill } from '@/entities/skill'
import { useAppSelector } from '@/store/hooks'
import { Button } from '@/shared/ui/Button'
import { FormInput } from '@/shared/ui/FormInput'
import { ImageUpload } from '@/shared/ui/ImageUpload'
import { Select } from '@/shared/ui/Select'
import { Textarea } from '@/shared/ui/Textarea'

import styles from './RegisterStepThree.module.css'

export type RegisterStepThreeValues = Pick<
  Skill,
  'title' | 'categoryId' | 'subcategoryId' | 'description' | 'images'
>

interface RegisterStepThreeProps {
  defaultValues: RegisterStepThreeValues
  onSubmit: (values: RegisterStepThreeValues) => void
  onBack: (values: RegisterStepThreeValues) => void
  isBackDisabled?: boolean
}

const schema: yup.ObjectSchema<RegisterStepThreeValues> = yup.object({
  title: yup
    .string()
    .trim()
    .required('Введите название навыка'),

  categoryId: yup
    .string()
    .required('Выберите категорию навыка'),

  subcategoryId: yup
    .string()
    .required('Выберите подкатегорию навыка'),

  description: yup
    .string()
    .trim()
    .required('Введите описание навыка'),

  images: yup
    .array()
    .of(yup.string().required())
    .min(1, 'Добавьте хотя бы одно изображение')
    .required(),
})

export function RegisterStepThree({
  defaultValues,
  onSubmit,
  onBack,
  isBackDisabled = false,
}: RegisterStepThreeProps) {
  const categories = useAppSelector(selectCategories)

  const {
    register,
    control,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<RegisterStepThreeValues>({
    defaultValues,
  })

  const categoryId = useWatch({
    control,
    name: 'categoryId',
  })

  const selectedCategory = categories.find(
    (category) => category.id === categoryId
  )

  const categoryOptions = categories.map((category) => ({
    value: category.id,
    label: category.name,
  }))

  const subcategoryOptions = (
    selectedCategory?.subcategories ?? []
  ).map((subcategory) => ({
    value: subcategory.id,
    label: subcategory.name,
  }))

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()
    clearErrors()

    try {
      const values = await schema.validate(getValues(), {
        abortEarly: false,
      })

      const category = categories.find(
        (item) => item.id === values.categoryId
      )

      if (!category) {
        setError('categoryId', {
          type: 'validation',
          message: 'Выберите категорию навыка',
        })
        return
      }

      if (
        !category.subcategories.some(
          (item) => item.id === values.subcategoryId
        )
      ) {
        setError('subcategoryId', {
          type: 'validation',
          message: 'Выберите подкатегорию навыка',
        })
        return
      }

      onSubmit(values)
    } catch (error) {
      if (!(error instanceof yup.ValidationError)) throw error

      error.inner.forEach((validationError) => {
        if (!validationError.path) return

        setError(
          validationError.path as keyof RegisterStepThreeValues,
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
      <div className={styles.fields}>
        <FormInput
          label="Название навыка"
          placeholder="Введите название вашего навыка"
          error={errors.title?.message}
          {...register('title')}
        />

        <Controller
          name="categoryId"
          control={control}
          render={({ field, fieldState }) => (
            <Select
              {...field}
              label="Категория навыка"
              placeholder="Выберите категорию навыка"
              options={categoryOptions}
              error={fieldState.error?.message}
              onChange={(value) => {
                if (value === field.value) return

                field.onChange(value)

                setValue('subcategoryId', '', {
                  shouldDirty: true,
                })

                clearErrors([
                  'categoryId',
                  'subcategoryId',
                ])
              }}
            />
          )}
        />

        <Controller
          name="subcategoryId"
          control={control}
          render={({ field, fieldState }) => (
            <Select
              {...field}
              label="Подкатегория навыка"
              placeholder="Выберите подкатегорию навыка"
              options={subcategoryOptions}
              error={fieldState.error?.message}
            />
          )}
        />

        <Textarea
          label="Описание"
          placeholder="Коротко опишите, чему можете научить"
          error={errors.description?.message}
          {...register('description')}
        />

        <Controller
          name="images"
          control={control}
          render={({ field, fieldState }) => (
            <div className={styles.images}>
              <ImageUpload
                value={field.value}
                onChange={(images) => {
                  field.onChange(images)

                  if (images.length > 0) {
                    clearErrors('images')
                  }
                }}
              />

              {fieldState.error?.message && (
                <span
                  className={styles.errorText}
                  role="alert"
                >
                  {fieldState.error.message}
                </span>
              )}
            </div>
          )}
        />
      </div>

      <div className={styles.actions}>
        <Button
          label="Назад"
          mode="secondary"
          type="button"
          onClick={() => onBack(getValues())}
          isDisabled={isBackDisabled}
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
