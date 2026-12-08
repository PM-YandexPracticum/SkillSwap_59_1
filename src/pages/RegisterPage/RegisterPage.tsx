import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { RegisterStepOne } from '@/features/auth/ui/RegisterStepOne'
import type { RegisterStepOneValues } from '@/features/auth/ui/RegisterStepOne'
import { RegisterStepTwo } from '@/features/auth/ui/RegisterStepTwo'
import type { RegisterStepTwoValues } from '@/features/auth/ui/RegisterStepTwo'
import { RegisterStepThree } from '@/features/auth/ui/RegisterStepThree'
import type { RegisterStepThreeValues } from '@/features/auth/ui/RegisterStepThree'
import { OfferPreviewModal } from '@/features/auth/ui/OfferPreviewModal'
import { addSkill, selectCategories } from '@/entities/skill'
import { registerUser } from '@/entities/user'
import type { User } from '@/entities/user'
import { login } from '@/features/auth'
import { ROUTES } from '@/shared/lib/constants'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { StepIndicator } from '@/shared/ui/StepIndicator'
import { InfoPanel } from '@/shared/ui/InfoPanel'
import lightBulb from '@/shared/assets/images/light-bulb.svg'
import userInfo from '@/shared/assets/images/user info.svg'
import schoolBoard from '@/shared/assets/images/school-board.svg'
import styles from './RegisterPage.module.css'

const TOTAL_STEPS = 3

interface RegisterLocationState {
  from?: string
}

export default function RegisterPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as RegisterLocationState | null
  const from = state?.from ?? ROUTES.HOME

  const [currentStep, setCurrentStep] = useState(1)
  const [stepOneData, setStepOneData] =
    useState<RegisterStepOneValues>({
      email: '',
      password: '',
    })

  const [stepTwoData, setStepTwoData] =
    useState<RegisterStepTwoValues>({
      name: '',
      birthDate: '',
      gender: 'не указан',
      cityId: '',
      avatarUrl: null,
      wantsToLearn: [],
    })

  const [stepThreeData, setStepThreeData] =
    useState<RegisterStepThreeValues>({
      title: '',
      categoryId: '',
      subcategoryId: '',
      description: '',
      images: [],
    })

  const [isOfferModalOpen, setIsOfferModalOpen] =
    useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isUserSaved, setIsUserSaved] = useState(false)
  const [isSkillSaved, setIsSkillSaved] = useState(false)

  const isSubmittingRef = useRef(false)
  const registeredUserRef = useRef<User | null>(null)
  const skillSavedRef = useRef(false)

  const categories = useAppSelector(selectCategories)

  const selectedCategory = categories.find(
    (category) => category.id === stepThreeData.categoryId,
  )

  const selectedSubcategory = selectedCategory?.subcategories.find(
    (subcategory) => subcategory.id === stepThreeData.subcategoryId,
  )

  function handleStepOneSubmit(values: RegisterStepOneValues) {
    setStepOneData(values)
    setCurrentStep(2)
  }

  function handleStepTwoSubmit(values: RegisterStepTwoValues) {
    setStepTwoData(values)
    setCurrentStep(3)
  }

  function handleStepTwoBack(values: RegisterStepTwoValues) {
    setStepTwoData(values)
    setCurrentStep(1)
  }

  function handleStepThreeBack(values: RegisterStepThreeValues) {
    setStepThreeData(values)
    setCurrentStep(2)
  }

  function handleStepThreeSubmit(values: RegisterStepThreeValues) {
    setStepThreeData(values)
    setSubmitError(null)
    setIsOfferModalOpen(true)
  }

  function closeOfferModal() {
    if (isSubmittingRef.current || skillSavedRef.current) return
    setSubmitError(null)
    setIsOfferModalOpen(false)
  }

  async function handleRegistrationDone() {
    if (isSubmittingRef.current) return

    isSubmittingRef.current = true
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const user =
        registeredUserRef.current ??
        (await dispatch(
          registerUser({
            ...stepOneData,
            ...stepTwoData,
          }),
        ).unwrap())

      registeredUserRef.current = user
      setIsUserSaved(true)

      if (!skillSavedRef.current) {
        await dispatch(
          addSkill({
            ...stepThreeData,
            authorId: user.id,
            type: 'teach',
            tags: [],
          }),
        ).unwrap()

        skillSavedRef.current = true
        setIsSkillSaved(true)
      }

      dispatch(
        login({
          id: user.id,
          name: user.name,
          email: user.email,
        }),
      )

      navigate(from, {
        replace: true,
        state: { registrationCompleted: true },
      })
    } catch {
      if (skillSavedRef.current) {
        setSubmitError('Предложение сохранено, но не удалось войти. Попробуйте ещё раз.')
      } else if (registeredUserRef.current) {
        setSubmitError('Аккаунт создан, но не удалось сохранить навык. Попробуйте ещё раз.')
      } else {
        setSubmitError('Не удалось сохранить пользователя. Попробуйте ещё раз.')
      }
    } finally {
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.indicator}>
        <StepIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />
      </div>

      {currentStep === 1 && (
        <>
          <RegisterStepOne
            defaultValues={stepOneData}
            onSubmit={handleStepOneSubmit}
          />

          <InfoPanel
            image={lightBulb}
            title="Добро пожаловать в SkillSwap!"
            description="Присоединяйтесь к SkillSwap и обменивайтесь знаниями и навыками с другими людьми"
          />
        </>
      )}

      {currentStep === 2 && (
        <>
          <RegisterStepTwo
            defaultValues={stepTwoData}
            onSubmit={handleStepTwoSubmit}
            onBack={handleStepTwoBack}
          />

          <InfoPanel
            image={userInfo}
            title="Расскажите немного о себе"
            description="Это поможет другим людям лучше вас узнать, чтобы выбрать для обмена"
          />
        </>
      )}

      {currentStep === 3 && (
        <>
          <RegisterStepThree
            defaultValues={stepThreeData}
            onSubmit={handleStepThreeSubmit}
            onBack={handleStepThreeBack}
            isBackDisabled={isUserSaved}
          />

          <InfoPanel
            image={schoolBoard}
            title="Укажите, чем вы готовы поделиться"
            description="Так другие люди смогут увидеть ваши предложения и предложить вам обмен!"
          />

          <OfferPreviewModal
            isOpen={isOfferModalOpen}
            onClose={closeOfferModal}
            onEdit={closeOfferModal}
            onDone={handleRegistrationDone}
            isSubmitting={isSubmitting}
            error={submitError}
            isEditDisabled={isSkillSaved}
            title={stepThreeData.title}
            description={stepThreeData.description}
            images={stepThreeData.images}
            categoryName={selectedCategory?.name ?? ''}
            subcategoryName={selectedSubcategory?.name ?? ''}
          />
        </>
      )}
    </div>
  )
}
