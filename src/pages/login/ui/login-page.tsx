import { Link } from '@tanstack/react-router'

import { LoginForm } from '@/shared/ui/login-form'

export function LoginPage() {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <LoginForm
        switchLink={
          <>
            Don&apos;t have an account? <Link to="/signup">Sign up</Link>
          </>
        }
      />
    </div>
  )
}
