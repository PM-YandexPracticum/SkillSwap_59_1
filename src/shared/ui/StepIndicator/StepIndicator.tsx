import classNames from 'classnames'
import styles from './StepIndicator.module.css'

type StepIndicatorProps = {
  currentStep: number
  totalSteps: number
}

export function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  return (
    <div className={styles.stepIndicator}>
      <p className={styles.title}>
        Шаг {currentStep} из {totalSteps}
      </p>

      <div className={styles.steps} aria-hidden="true">
        {Array.from({ length: totalSteps }, (_, index) => (
          <span
            key={index}
            className={classNames(styles.step, {
              [styles.active]: index < currentStep,
            })}
          />
        ))}
      </div>
    </div>
  )
}
