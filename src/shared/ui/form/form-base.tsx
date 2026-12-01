import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/shared/ui/field'

import { useFieldContext } from './hooks'

export type FormControlProps = {
  label?: ReactNode
  description?: ReactNode
  required?: boolean
  disabled?: boolean
}

type FormBaseProps = FormControlProps & {
  children: ReactNode
  horizontal?: boolean
  controlFirst?: boolean
  className?: string
}

function toMessages(errors: unknown[]): string[] {
  return errors
    .map((error) => {
      if (typeof error === 'string') return error
      if (error && typeof error === 'object' && 'message' in error) {
        return String((error as { message?: unknown }).message ?? '')
      }
      return ''
    })
    .filter(Boolean)
}

export function FormBase({
  children,
  label,
  description,
  controlFirst,
  horizontal,
  required,
  className,
}: FormBaseProps) {
  const field = useFieldContext()
  const messages = toMessages(field.state.meta.errors)
  const isInvalid =
    messages.length > 0 ||
    (field.state.meta.isTouched && !field.state.meta.isValid)

  const labelElement = (
    <FieldLabel htmlFor={field.name}>
      {label} {required ? <span className="text-destructive">*</span> : null}
    </FieldLabel>
  )
  const descriptionElement = description ? (
    <FieldDescription>{description}</FieldDescription>
  ) : null
  const errorElement = isInvalid ? (
    <FieldError errors={messages.map((message) => ({ message }))} />
  ) : null

  return (
    <Field
      data-invalid={isInvalid}
      orientation={horizontal ? 'horizontal' : undefined}
      className={cn(horizontal && 'items-start', className)}
    >
      {controlFirst ? (
        <>
          {children}
          <FieldContent>
            {labelElement}
            {descriptionElement}
            {errorElement}
          </FieldContent>
        </>
      ) : (
        <>
          {label ? <FieldContent>{labelElement}</FieldContent> : null}
          {children}
          <FieldContent>
            {descriptionElement}
            {errorElement}
          </FieldContent>
        </>
      )}
    </Field>
  )
}
