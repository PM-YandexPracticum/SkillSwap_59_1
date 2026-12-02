import { useState } from 'react'
import { RegisterStepOne } from '@/features/auth/ui/RegisterStepOne'
import type { RegisterStepOneValues } from '@/features/auth/ui/RegisterStepOne'
import { RegisterStepTwo } from '@/features/auth/ui/RegisterStepTwo'
import type { RegisterStepTwoValues } from '@/features/auth/ui/RegisterStepTwo'
import { Button } from '@/shared/ui/Button'
import { StepIndicator } from '@/shared/ui/StepIndicator'
import { InfoPanel } from '@/shared/ui/InfoPanel'
import lightBulb from '@/shared/assets/images/light-bulb.svg'
import userInfo from '@/shared/assets/images/user info.svg'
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
        <div className={styles.stepStub}>
          <div>
            <p>Шаг 3 (заглушка)</p>

            <Button
              label="Назад"
              mode="secondary"
              onClick={() => setCurrentStep(2)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
