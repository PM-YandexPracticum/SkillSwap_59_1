import {
  forwardRef,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  type ChangeEvent,
  type TextareaHTMLAttributes,
} from 'react'
import cn from 'classnames'
import styles from './Textarea.module.css'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string | boolean
  hint?: string
}

// forwardRef нужен для корректной работы с register из react-hook-form
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className, id, value, onChange, ...rest }, ref) => {
    const generatedId = useId()
    const textareaId = id ?? generatedId
    const errorId = `${textareaId}-error`
    const hintId = `${textareaId}-hint`

    // внутренний ref нужен, чтобы считать высоту (scrollHeight)
    const innerRef = useRef<HTMLTextAreaElement | null>(null)

    // один узел отдаём и react-hook-form, и себе
    const setRefs = useCallback(
      (node: HTMLTextAreaElement | null) => {
        innerRef.current = node
        if (typeof ref === 'function') {
          ref(node)
        } else if (ref) {
          ref.current = node
        }
      },
      [ref],
    )

    // рамка входит в высоту (border-box), поэтому добавляем её к scrollHeight
    const adjustHeight = useCallback(() => {
      const element = innerRef.current
      if (!element) return
      element.style.height = 'auto'
      const borders = element.offsetHeight - element.clientHeight
      element.style.height = `${element.scrollHeight + borders}px`
    }, [])

    // useLayoutEffect считает высоту до отрисовки, поэтому поле не «прыгает»
    useLayoutEffect(() => {
      adjustHeight()
    }, [adjustHeight, value])

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
      onChange?.(event)
      adjustHeight()
    }

    const errorMessage =
      typeof error === 'string' && error.trim().length > 0 ? error : null
    const hasError = error === true || errorMessage !== null

    // скринридер читает то, что сейчас показано под полем
    const describedBy = errorMessage ? errorId : hint ? hintId : undefined

    return (
      <div className={cn(styles.wrapper, className)}>
        <label htmlFor={textareaId} className={styles.label}>
          {label}
        </label>

        <textarea
          rows={1}
          {...rest}
          ref={setRefs}
          id={textareaId}
          value={value}
          onChange={handleChange}
          className={cn(styles.textarea, hasError && styles.textareaError)}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
        />

        {/* ошибка заменяет подсказку */}
        {errorMessage ? (
          <span id={errorId} role="alert" className={styles.errorText}>
            {errorMessage}
          </span>
        ) : (
          hint && (
            <span id={hintId} className={styles.hintText}>
              {hint}
            </span>
          )
        )}
      </div>
    )
  },
)

Textarea.displayName = 'Textarea'