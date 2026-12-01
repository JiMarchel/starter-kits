import { Link } from '@tanstack/react-router'

import { SignupForm } from '@/shared/ui/signup-form'

export function SignupPage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <SignupForm
        switchLink={
          <>
            Already have an account? <Link to="/">Sign in</Link>
          </>
        }
      />
    </main>
  )
}
