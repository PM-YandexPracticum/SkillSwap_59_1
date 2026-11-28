import { useState } from 'react'
import { RegisterStepOne } from '@/features/auth/ui/RegisterStepOne'
import type { RegisterStepOneValues } from '@/features/auth/ui/RegisterStepOne'
import { StepIndicator } from '@/shared/ui/StepIndicator'
import { InfoPanel } from '@/shared/ui/InfoPanel'
import lightBulb from '@/shared/assets/images/light-bulb.svg'
import styles from './RegisterPage.module.css'

const TOTAL_STEPS = 3

type RegisterData = RegisterStepOneValues

export default function RegisterPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [data, setData] = useState<RegisterData>({ email: '', password: '' })

  function handleStepOneSubmit(values: RegisterStepOneValues) {
    setData(values)
    setCurrentStep(2)
  }

  return (
    <div className={styles.page}>
      <div className={styles.indicator}>
        <StepIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />
      </div>

      {currentStep === 1 ? (
        <RegisterStepOne onSubmit={handleStepOneSubmit} />
      ) : (
        <div className={styles.stepStub} data-email={data.email}>
          Шаг 2
        </div>
      )}

      <InfoPanel
        image={lightBulb}
        title="Добро пожаловать в SkillSwap!"
        description="Присоединяйтесь к SkillSwap и обменивайтесь знаниями и навыками с другими людьми"
      />
    </div>
  )
}
