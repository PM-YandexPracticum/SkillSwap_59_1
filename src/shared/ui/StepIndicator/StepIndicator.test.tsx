import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { StepIndicator } from './StepIndicator'
import styles from './StepIndicator.module.css'

describe('StepIndicator', () => {
  it('отображает текст текущего шага и общего кол-ва шагов', () => {
    render(<StepIndicator currentStep={2} totalSteps={3} />)

    expect(screen.getByText('Шаг 2 из 3')).toBeInTheDocument()
  })

  it('рендерит количество полосок, равное количеству шагов', () => {
    const { container } = render(<StepIndicator currentStep={2} totalSteps={3} />)

    expect(container.querySelectorAll(`.${styles.step}`)).toHaveLength(3)
  })

  it.each([
    { currentStep: 1, expected: [true, false, false] },
    { currentStep: 2, expected: [true, true, false] },
    { currentStep: 3, expected: [true, true, true] },
  ])(
    'правильно отображает активные полоски для каждого шага $currentStep, включая текущий',
    ({ currentStep, expected }) => {
      const { container } = render(<StepIndicator currentStep={currentStep} totalSteps={3} />)

      const steps = container.querySelectorAll(`.${styles.step}`)

      expect(steps).toHaveLength(3)

      const activeSteps = Array.from(steps, (step) => step.classList.contains(styles.active))

      expect(activeSteps).toEqual(expected)
    },
  )

  it('поддерживает произвольное количество шагов, формируя индикатор на основе переданных пропсов', () => {
    const { container } = render(<StepIndicator currentStep={4} totalSteps={5} />)

    expect(screen.getByText('Шаг 4 из 5')).toBeInTheDocument()
    expect(container.querySelectorAll(`.${styles.step}`)).toHaveLength(5)
    expect(container.querySelectorAll(`.${styles.step}.${styles.active}`)).toHaveLength(4)
  })
})
