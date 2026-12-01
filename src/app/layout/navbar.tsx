import { Link } from '@tanstack/react-router'

import { ThemeToggle } from './theme-toggle'

export function Navbar() {
  return (
    <nav className="flex items-center justify-between gap-4 border-b border-border bg-background px-6 py-3">
      <div className="flex items-center gap-6">
        <Link to="/" className="text-sm font-semibold text-foreground">
          stater-kit
        </Link>
        <Link
          to="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Sign in
        </Link>
        <Link
          to="/signup"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Sign up
        </Link>
      </div>
      <ThemeToggle />
    </nav>
  )
}
