import { Link } from '@tanstack/react-router'

import { LoginForm } from '@/shared/ui/login-form'

export function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <LoginForm
        switchLink={
          <>
            Don&apos;t have an account? <Link to="/signup">Sign up</Link>
          </>
        }
      />
    </main>
  )
}
