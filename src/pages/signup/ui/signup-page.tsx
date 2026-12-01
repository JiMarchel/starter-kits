import { Link } from '@tanstack/react-router'

import { SignupForm } from '@/shared/ui/signup-form'

export function SignupPage() {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <SignupForm
        switchLink={
          <>
            Already have an account? <Link to="/">Sign in</Link>
          </>
        }
      />
    </div>
  )
}
