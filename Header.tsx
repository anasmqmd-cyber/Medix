import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './Icon'
import { useShell } from './Shell'

export function Header({ back, right }: { back?: { to: string; label: string }; right?: ReactNode }) {
  const { openMenu } = useShell()
  return (
    <div className="flex h-11 items-center justify-between text-accent">
      {back ? (
        <Link to={back.to} className="-ml-2 flex min-h-11 items-center gap-1 pr-3">
          <Icon name="back" size={22} />
          <span>{back.label}</span>
        </Link>
      ) : (
        <button onClick={openMenu} aria-label="Menu" className="-ml-2 flex h-11 w-11 items-center justify-center md:invisible">
          <Icon name="menu" />
        </button>
      )}
      {right ?? (
        <Link to="/search" aria-label="Search" className="-mr-2 flex h-11 w-11 items-center justify-center">
          <Icon name="search" size={22} />
        </Link>
      )}
    </div>
  )
}
