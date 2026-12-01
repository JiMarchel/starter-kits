import type { ComponentProps, ReactNode } from 'react'

import { z } from 'zod'

import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Card, CardContent } from '@/shared/ui/card'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldSeparator,
} from '@/shared/ui/field'
import { useAppForm } from '@/shared/ui/form'

const emailValidator = z
  .string()
  .min(1, 'Email is required')
  .email('Invalid email address')

const passwordValidator = z
  .string()
  .min(8, 'Password must be at least 8 characters')

export type SignupFormValues = {
  email: string
  password: string
  confirmPassword: string
}

export type SignupFormProps = Omit<ComponentProps<'div'>, 'onSubmit'> & {
  onSubmit?: (values: SignupFormValues) => void | Promise<void>
  onGoogleSignIn?: () => void
  onAppleSignIn?: () => void
  switchLink?: ReactNode
}

export function SignupForm({
  className,
  onSubmit,
  onGoogleSignIn,
  onAppleSignIn,
  switchLink,
  ...props
}: SignupFormProps) {
  const form = useAppForm({
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    } satisfies SignupFormValues,
    onSubmit: async ({ value }) => {
      await onSubmit?.(value)
    },
  })

  return (
    <div
      className={cn('flex w-full max-w-md flex-col gap-6', className)}
      {...props}
    >
      <Card className="overflow-hidden p-0">
        <CardContent className="p-6 md:p-8">
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Create your account</h1>
                <p className="text-balance text-muted-foreground">
                  Enter your email below to create your account
                </p>
              </div>

              <form.AppField
                name="email"
                validators={{ onChange: emailValidator }}
              >
                {(field) => (
                  <field.Input
                    label="Email"
                    type="email"
                    placeholder="m@example.com"
                    description="We'll use this to contact you. We will not share your email with anyone else."
                    required
                  />
                )}
              </form.AppField>

              <form.AppField
                name="password"
                validators={{ onChange: passwordValidator }}
              >
                {(field) => (
                  <field.Input
                    label="Password"
                    type="password"
                    description="Must be at least 8 characters long."
                    required
                  />
                )}
              </form.AppField>

              <form.AppField
                name="confirmPassword"
                validators={{
                  onChange: ({ value, fieldApi }) =>
                    value !== fieldApi.form.getFieldValue('password')
                      ? 'Passwords do not match'
                      : undefined,
                }}
              >
                {(field) => (
                  <field.Input
                    label="Confirm Password"
                    type="password"
                    required
                  />
                )}
              </form.AppField>

              <form.Subscribe
                selector={(state) => [state.canSubmit, state.isSubmitting]}
              >
                {([canSubmit, isSubmitting]) => (
                  <Field>
                    <Button type="submit" disabled={!canSubmit || isSubmitting}>
                      {isSubmitting ? 'Please wait...' : 'Create Account'}
                    </Button>
                  </Field>
                )}
              </form.Subscribe>

              <FieldSeparator>Or continue with</FieldSeparator>
              <Field className="grid grid-cols-2 gap-4">
                <Button
                  variant="outline"
                  type="button"
                  onClick={onGoogleSignIn}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                      fill="currentColor"
                    />
                  </svg>
                  Google
                </Button>
                <Button variant="outline" type="button" onClick={onAppleSignIn}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
                      fill="currentColor"
                    />
                  </svg>
                  Apple
                </Button>
              </Field>

              {switchLink ? (
                <FieldDescription className="text-center">
                  {switchLink}
                </FieldDescription>
              ) : null}
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
