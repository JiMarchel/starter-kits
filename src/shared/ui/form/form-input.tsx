import { useState } from 'react'
import type { ChangeEvent, HTMLAttributes } from 'react'

import { Eye, EyeOff } from 'lucide-react'

import { cn } from '@/shared/lib/cn'
import { Input } from '@/shared/ui/input'

import { FormBase } from './form-base'
import type { FormControlProps } from './form-base'
import { useFieldContext } from './hooks'

export interface FormInputProps extends FormControlProps {
  placeholder?: string
  type?: string
  className?: string
  autoComplete?: string
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode']
  maxLength?: number
  numericOnly?: boolean
  formatValue?: (value: string) => string
}

export function FormInput({
  autoComplete,
  inputMode,
  maxLength,
  numericOnly,
  placeholder,
  type,
  className,
  formatValue,
  disabled,
  ...props
}: FormInputProps) {
  const field = useFieldContext<string>()
  const [visible, setVisible] = useState(false)

  const isPassword = type === 'password'
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
  const effectiveType = isPassword
    ? visible
      ? 'text'
      : 'password'
    : (type ?? 'text')

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const cleaned = numericOnly
      ? event.target.value.replace(/\D/g, '')
      : event.target.value
    const limited =
      typeof maxLength === 'number' ? cleaned.slice(0, maxLength) : cleaned
    field.handleChange(formatValue ? formatValue(limited) : limited)
  }

  const input = (
    <Input
      id={field.name}
      name={field.name}
      value={field.state.value}
      onBlur={field.handleBlur}
      onChange={handleChange}
      aria-invalid={isInvalid}
      placeholder={placeholder}
      type={effectiveType}
      autoComplete={autoComplete}
      inputMode={inputMode ?? (numericOnly ? 'numeric' : undefined)}
      maxLength={maxLength}
      pattern={numericOnly ? '[0-9]*' : undefined}
      disabled={disabled}
      className={cn(isPassword && 'pr-9', className)}
    />
  )

  return (
    <FormBase {...props} disabled={disabled}>
      {isPassword ? (
        <div className="relative">
          {input}
          <button
            type="button"
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible((previous) => !previous)}
            disabled={disabled}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
          >
            {visible ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
      ) : (
        input
      )}
    </FormBase>
  )
}
