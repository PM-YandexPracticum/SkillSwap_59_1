import { useEffect, useId, useRef, useState } from 'react'
import cn from 'classnames'
import DatePicker from 'react-datepicker'
import { format, isValid, parse } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Icon } from '@/shared/ui/Icon'
import { Button } from '@/shared/ui/Button'
import 'react-datepicker/dist/react-datepicker.css'
import styles from './DateInput.module.css'

export type DateInputProps = {
  label: string
  placeholder?: string
  value?: string
  onChange: (value: string) => void
  name?: string
  id?: string
  error?: string | boolean
  disabled?: boolean
  className?: string
}

function parseDate(value: string, dateFormat: string): Date | null {
  if (!value) return null

  const date = parse(value, dateFormat, new Date())

  if (!isValid(date) || format(date, dateFormat) !== value) {
    return null
  }

  return date
}

function formatDisplayDate(value: string): string {
  const date = parseDate(value, 'yyyy-MM-dd')
  return date ? format(date, 'dd.MM.yyyy') : ''
}

// Автоматически добавляем точки при вводе даты
function formatDateInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8)

  if (digits.length >= 4) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`
  }

  if (digits.length >= 2) {
    return `${digits.slice(0, 2)}.${digits.slice(2)}`
  }

  return digits
}

export function DateInput({
  label,
  placeholder = 'дд.мм.гггг',
  value = '',
  onChange,
  name,
  id,
  error,
  disabled = false,
  className,
}: DateInputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const wrapperRef = useRef<HTMLDivElement>(null)

  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState(() =>
    formatDisplayDate(value)
  )
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    setInputValue(formatDisplayDate(value))
  }, [value])

  useEffect(() => {
    if (!isOpen) return

    const closeWithoutSaving = () => {
      setIsOpen(false)
      setInputValue(formatDisplayDate(value))
      setValidationError('')
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        closeWithoutSaving()
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeWithoutSaving()
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, value])

  const openCalendar = () => {
    if (disabled) return

    setSelectedDate(
      parseDate(inputValue, 'dd.MM.yyyy') ??
        parseDate(value, 'yyyy-MM-dd')
    )
    setValidationError('')
    setIsOpen(true)
  }

  const handleDateChange = (date: Date | null) => {
    setSelectedDate(date)
    setInputValue(date ? format(date, 'dd.MM.yyyy') : '')
    setValidationError('')
  }

  const handleCancel = () => {
    setInputValue(formatDisplayDate(value))
    setValidationError('')
    setIsOpen(false)
  }

  const handleConfirm = () => {
    if (!inputValue.trim()) {
      onChange('')
      setValidationError('')
      setIsOpen(false)
      return
    }

    const date = parseDate(inputValue, 'dd.MM.yyyy')

    if (!date || date > new Date()) {
      setValidationError(
        'Введите корректную дату не позднее сегодняшней'
      )
      return
    }

    onChange(format(date, 'yyyy-MM-dd'))
    setValidationError('')
    setIsOpen(false)
  }

  const errorMessage =
    validationError || (typeof error === 'string' ? error : '')

  return (
    <div
      ref={wrapperRef}
      className={cn(styles.wrapper, className)}
    >
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>

      <div
        className={cn(styles.inputContainer, {
          [styles.inputContainerError]: Boolean(
            error || validationError
          ),
        })}
      >
        <input
          id={inputId}
          name={name}
          type="text"
          inputMode="numeric"
          maxLength={10}
          placeholder={placeholder}
          value={inputValue}
          disabled={disabled}
          aria-invalid={Boolean(error || validationError)}
          className={styles.input}
          onFocus={openCalendar}
          onChange={(event) => {
            const rawValue = event.target.value

            const removingLastDot =
              inputValue.endsWith('.') &&
              rawValue === inputValue.slice(0, -1)

            const digits = rawValue
              .replace(/\D/g, '')
              .slice(0, 8)

            setInputValue(
              formatDateInput(
                removingLastDot
                  ? digits.slice(0, -1)
                  : digits
              )
            )

            setValidationError('')
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && isOpen) {
              event.preventDefault()
              handleConfirm()
            }
          }}
        />

        <button
          type="button"
          className={styles.calendarButton}
          onClick={openCalendar}
          disabled={disabled}
          aria-label="Открыть календарь"
        >
          <Icon
            name="calendar"
            className={styles.calendarIcon}
          />
        </button>
      </div>

      {errorMessage && (
        <span role="alert" className={styles.errorText}>
          {errorMessage}
        </span>
      )}

      {isOpen && (
        <div className={styles.calendarPopup}>
          <DatePicker
            inline
            selected={selectedDate}
            onChange={handleDateChange}
            locale={ru}
            calendarStartDay={1}
            maxDate={new Date()}
            showMonthDropdown
            showYearDropdown
            dropdownMode="select"
          />

          <div className={styles.actions}>
            <Button
              label="Отменить"
              mode="secondary"
              onClick={handleCancel}
            />
            <Button
              label="Выбрать"
              onClick={handleConfirm}
            />
          </div>
        </div>
      )}
    </div>
  )
}