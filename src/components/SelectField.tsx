import * as Select from '@radix-ui/react-select'
import type { Ref } from 'react'
import { useLocale } from '@/i18n/useLocale'

interface Props {
  id?: string
  name?: string
  value: string
  options: readonly { value: string; label: string; lang?: string }[]
  onValueChange: (value: string) => void
  onBlur?: () => void
  triggerRef?: Ref<HTMLButtonElement>
  triggerClassName?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  'aria-label'?: string
  'aria-invalid'?: boolean
}

const emptyOption = '__empty_option__'

export default function SelectField({
  id, name, value, options, onValueChange, onBlur, triggerRef, triggerClassName, placeholder, disabled, required,
  'aria-label': label, 'aria-invalid': invalid,
}: Props) {
  const { dir } = useLocale()
  const emptyValue = options.some(option => option.value === '') ? emptyOption : ''

  return (
    <Select.Root
      dir={dir}
      name={name}
      value={value || emptyValue}
      onValueChange={next => onValueChange(next === emptyOption ? '' : next)}
      disabled={disabled}
      required={required}
    >
      <Select.Trigger
        id={id}
        ref={triggerRef}
        onBlur={onBlur}
        aria-label={label}
        aria-invalid={invalid}
        className={`field flex items-center justify-between gap-2 text-start disabled:opacity-50 ${triggerClassName ?? ''}`}
      >
        <Select.Value placeholder={placeholder} />
        <Select.Icon aria-hidden="true" className="shrink-0">
          <svg viewBox="0 0 16 16" fill="none" width="16" height="16">
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          align="start"
          sideOffset={4}
          className="z-[60] max-h-[var(--radix-select-content-available-height)] w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-divider bg-accent text-text-primary shadow-lg"
        >
          <Select.Viewport className="p-1">
            {options.map(option => (
              <Select.Item
                key={option.value}
                value={option.value || emptyOption}
                className="cursor-default rounded px-3 py-2 text-body-sm outline-none data-[highlighted]:bg-surface-hover data-[state=checked]:font-semibold"
              >
                <Select.ItemText>
                  {option.lang ? <span lang={option.lang}>{option.label}</span> : option.label}
                </Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  )
}
