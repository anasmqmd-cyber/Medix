import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './Icon'

export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="page-enter mx-auto w-full max-w-2xl px-5 pb-32 md:pb-12" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }}>
      {children}
    </main>
  )
}

export function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-1 mt-1">
      <h1 className="font-serif text-[34px] font-medium leading-tight tracking-tight">{children}</h1>
      {sub ? <div className="mt-1 text-[13px] text-mute">{sub}</div> : null}
    </div>
  )
}

export function H2({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mb-2 mt-7 scroll-mt-28 font-serif text-[24px] font-medium leading-snug tracking-tight">
      {children}
    </h2>
  )
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="my-3 flex rounded-[10px] bg-fill p-0.5 text-[13px]">
      {options.map((o) => (
        <button key={o} role="tab" aria-selected={o === value} onClick={() => onChange(o)}
          className={'min-h-10 flex-1 rounded-lg px-1 ' + (o === value ? 'bg-surface text-ink shadow-sm' : 'text-mute')}>
          {o}
        </button>
      ))}
    </div>
  )
}

export function Chip({ children, active, onClick }: { children: ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      className={'mr-2 min-h-9 whitespace-nowrap rounded-full px-4 text-[14px] ' + (active ? 'bg-accent text-on-accent' : 'bg-fill text-ink')}>
      {children}
    </button>
  )
}

export function Row({ title, sub, meta, to }: { title: ReactNode; sub?: ReactNode; meta?: ReactNode; to?: string }) {
  const inner = (
    <>
      <div className="min-w-0 flex-1">
        <div className="font-medium">{title}</div>
        {sub ? <div className="truncate text-[15px] text-mute">{sub}</div> : null}
      </div>
      {meta ? <div className="text-[13px] text-mute">{meta}</div> : null}
      {to ? <span className="text-mute"><Icon name="chevron" size={18} /></span> : null}
    </>
  )
  const cls = 'flex min-h-12 items-center gap-3 border-b border-line py-3'
  return to ? <Link to={to} className={cls}>{inner}</Link> : <div className={cls}>{inner}</div>
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="mt-16 text-center">
      <div className="font-serif text-[22px]">{title}</div>
      <p className="mx-auto mt-2 max-w-xs text-[15px] text-mute">{body}</p>
    </div>
  )
}
