import {
  forwardRef,
  useId,
  useState,
  useRef,
  useEffect,
  useCallback,
} from 'react'
import type { KeyboardEvent, ChangeEvent } from 'react'

import { Icon } from '@/shared/ui/Icon'
import styles from './Select.module.css'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps {
  label: string
  placeholder?: string
  options: SelectOption[]
  value: string
  onChange: (value: string) => void
  searchable?: boolean
  onBlur?: () => void
  error?: string
}

export const Select = forwardRef<HTMLInputElement, SelectProps>(
  (
    {
      label,
      placeholder,
      options,
      value,
      onChange,
      onBlur,
      error,
      searchable = false,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false)
    const [activeIndex, setActiveIndex] = useState(-1)
    const [searchQuery, setSearchQuery] = useState('')

    const wrapperRef = useRef<HTMLDivElement>(null)

    const inputId = useId()
    const listId = `${inputId}-list`
    const errorId = `${inputId}-error`

    const selectedOption = options.find(
      (option) => option.value === value
    )

    const filteredOptions = searchable
      ? options.filter((option) =>
          option.label
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
        )
      : options

    const showClear = searchable && isOpen && searchQuery !== ''

    const closeDropdown = useCallback(() => {
      setIsOpen(false)
      setActiveIndex(-1)
      setSearchQuery('')
    }, [])

    const toggleDropdown = () => {
      if (isOpen) {
        closeDropdown()
      } else {
        setIsOpen(true)
        setActiveIndex(-1)
      }
    }

    const handleInputClick = () => {
      setIsOpen(true)
    }

    const handleSelect = (optionValue: string) => {
      onChange(optionValue)
      closeDropdown()
    }

    const handleSearch = (
      event: ChangeEvent<HTMLInputElement>
    ) => {
      setSearchQuery(event.currentTarget.value)
      setActiveIndex(-1)
      setIsOpen(true)
    }

    const handleClear = () => {
      setSearchQuery('')
      setActiveIndex(-1)
      document.getElementById(inputId)?.focus()
    }

    const handleIconClick = () => {
      if (showClear) {
        handleClear()
      } else {
        document.getElementById(inputId)?.focus()
        toggleDropdown()
      }
    }

    const handleBlur = () => {
      closeDropdown()
      onBlur?.()
    }

    const handleKeyDown = (
      event: KeyboardEvent<HTMLInputElement>
    ) => {
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault()
          setIsOpen(true)
          setActiveIndex((prev) =>
            Math.min(prev + 1, filteredOptions.length - 1)
          )
          break

        case 'ArrowUp':
          event.preventDefault()
          setIsOpen(true)
          setActiveIndex((prev) =>
            prev <= 0
              ? filteredOptions.length - 1
              : Math.min(prev - 1, filteredOptions.length - 1)
          )
          break

        case 'Enter':
          event.preventDefault()

          if (!isOpen) {
            setIsOpen(true)
            setActiveIndex(filteredOptions.length ? 0 : -1)
          } else if (filteredOptions[activeIndex]) {
            handleSelect(filteredOptions[activeIndex].value)
          }
          break

        case 'Escape':
          if (isOpen) {
            event.preventDefault()
            closeDropdown()
          }
          break

        case 'Tab':
          closeDropdown()
          break
      }
    }

    useEffect(() => {
      if (!isOpen) return

      const handleClickOutside = (event: MouseEvent) => {
        if (
          wrapperRef.current &&
          !wrapperRef.current.contains(event.target as Node)
        ) {
          closeDropdown()
        }
      }

      document.addEventListener('mousedown', handleClickOutside)

      return () => {
        document.removeEventListener(
          'mousedown',
          handleClickOutside
        )
      }
    }, [isOpen, closeDropdown])

    useEffect(() => {
      if (!isOpen || activeIndex < 0) return

      const activeOption = document.getElementById(
        `${listId}-option-${activeIndex}`
      )

      activeOption?.scrollIntoView?.({ block: 'nearest' })
    }, [isOpen, activeIndex, listId])

    return (
      <div ref={wrapperRef} className={styles.wrapper}>
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>

        <div className={styles.dropdown}>
          <div className={styles.field}>
            <input
              ref={ref}
              id={inputId}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              className={
                searchable
                  ? `${styles.input} ${styles.inputSearchable}`
                  : styles.input
              }
              type="text"
              role="combobox"
              aria-expanded={isOpen}
              aria-controls={isOpen ? listId : undefined}
              aria-autocomplete={
                searchable ? 'list' : undefined
              }
              aria-activedescendant={
                isOpen && filteredOptions[activeIndex]
                  ? `${listId}-option-${activeIndex}`
                  : undefined
              }
              placeholder={
                searchable && isOpen
                  ? selectedOption?.label ?? placeholder
                  : placeholder
              }
              value={
                searchable && isOpen
                  ? searchQuery
                  : selectedOption?.label ?? ''
              }
              readOnly={!searchable}
              onClick={handleInputClick}
              onChange={handleSearch}
              onFocus={(event) => {
                if (searchable && !isOpen) {
                  event.currentTarget.select()
                }
              }}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
            />

            <button
              type="button"
              className={styles.toggleButton}
              aria-label={
                showClear
                  ? 'Очистить поиск'
                  : isOpen
                    ? 'Закрыть список'
                    : 'Открыть список'
              }
              tabIndex={-1}
              onMouseDown={(event) => event.preventDefault()}
              onClick={handleIconClick}
            >
              <Icon
                name={showClear ? 'close' : 'chevronDown'}
                className={
                  isOpen && !showClear
                    ? `${styles.icon} ${styles.iconOpen}`
                    : styles.icon
                }
              />
            </button>
          </div>

          {isOpen && (
            <ul
              id={listId}
              role="listbox"
              aria-label={label}
              className={styles.list}
            >
              {filteredOptions.map((option, index) => (
                <li key={option.value} role="presentation">
                  <button
                    id={`${listId}-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={option.value === value}
                    className={
                      activeIndex === index
                        ? `${styles.option} ${styles.optionActive}`
                        : styles.option
                    }
                    tabIndex={-1}
                    onMouseDown={(event) =>
                      event.preventDefault()
                    }
                    onClick={() => handleSelect(option.value)}
                  >
                    {option.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {error && (
          <span
            id={errorId}
            role="alert"
            className={styles.errorText}
          >
            {error}
          </span>
        )}
      </div>
    )
  }
)

Select.displayName = 'Select'
