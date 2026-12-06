import { useState } from 'react'
import { RegisterStepOne } from '@/features/auth/ui/RegisterStepOne'
import type { RegisterStepOneValues } from '@/features/auth/ui/RegisterStepOne'
import { RegisterStepTwo } from '@/features/auth/ui/RegisterStepTwo'
import type { RegisterStepTwoValues } from '@/features/auth/ui/RegisterStepTwo'
import { RegisterStepThree } from '@/features/auth/ui/RegisterStepThree'
import type { RegisterStepThreeValues } from '@/features/auth/ui/RegisterStepThree'
import { OfferPreviewModal } from '@/features/auth/ui/OfferPreviewModal'
import { selectCategories } from '@/entities/skill'
import { useAppSelector } from '@/store/hooks'
import { StepIndicator } from '@/shared/ui/StepIndicator'
import { InfoPanel } from '@/shared/ui/InfoPanel'
import lightBulb from '@/shared/assets/images/light-bulb.svg'
import userInfo from '@/shared/assets/images/user info.svg'
import schoolBoard from '@/shared/assets/images/school-board.svg'
import styles from './RegisterPage.module.css'

const TOTAL_STEPS = 3

export default function RegisterPage() {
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
    setIsOfferModalOpen(true)
  }

  function closeOfferModal() {
    setIsOfferModalOpen(false)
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
            onDone={() => {}}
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
