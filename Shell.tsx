import { createContext, useContext, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

const ShellContext = createContext<{ openMenu: () => void }>({ openMenu: () => {} })
export const useShell = () => useContext(ShellContext)

interface Tab { to: string; label: string; icon: IconName; end?: boolean }
const home: Tab = { to: '/', label: 'Home', icon: 'home', end: true }
const drugs: Tab = { to: '/drugs', label: 'Drugs', icon: 'pill' }
const notes: Tab = { to: '/notes', label: 'Notes', icon: 'notes' }
const labs: Tab = { to: '/labs', label: 'Labs', icon: 'flask' }
const menuItems: Tab[] = [
  { to: '/diseases', label: 'Diseases', icon: 'heart' },
  { to: '/history', label: 'History', icon: 'clipboard' },
  { to: '/reminders', label: 'Reminders', icon: 'bell' },
  { to: '/search', label: 'Search', icon: 'search' },
]

function TabLink({ tab }: { tab: Tab }) {
  return (
    <NavLink to={tab.to} end={tab.end}
      className={({ isActive }) => 'flex min-h-12 flex-col items-center justify-center text-[11px] ' + (isActive ? 'font-semibold text-accent' : 'text-mute')}>
      <Icon name={tab.icon} />
      <span>{tab.label}</span>
    </NavLink>
  )
}

function RailLink({ tab }: { tab: Tab }) {
  return (
    <NavLink to={tab.to} end={tab.end}
      className={({ isActive }) => 'flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] ' + (isActive ? 'bg-accent-soft font-medium text-accent' : 'text-ink')}>
      <Icon name={tab.icon} size={22} />
      {tab.label}
    </NavLink>
  )
}

export function Shell() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <ShellContext.Provider value={{ openMenu: () => setOpen(true) }}>
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-line bg-surface px-4 py-6 md:flex">
        <div className="mb-5 px-3 font-serif text-[24px]">MedVault</div>
        <Link to="/new" className="mb-4 flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 text-[15px] font-medium text-on-accent">
          <Icon name="plus" size={20} /> New note
        </Link>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {[home, drugs, notes, labs].map((t) => <RailLink key={t.to} tab={t} />)}
        </nav>
        <div className="my-4 border-t border-line" />
        <nav aria-label="More" className="flex flex-col gap-1">
          {menuItems.map((t) => <RailLink key={t.to} tab={t} />)}
        </nav>
        <div className="mt-auto flex flex-col gap-1">
          <RailLink tab={{ to: '/settings', label: 'Settings', icon: 'settings' }} />
          <div className="flex items-center gap-3 px-3 py-2 text-[13px] text-mute"><Icon name="sync" size={18} /> Not connected yet</div>
        </div>
      </aside>

      <div className="md:pl-60" key={location.pathname}>
        <Outlet />
      </div>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 items-center border-t border-line bg-surface px-2 pt-2 md:hidden"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 8px)' }}>
        <TabLink tab={home} />
        <TabLink tab={drugs} />
        <Link to="/new" aria-label="New note" className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent text-on-accent">
          <Icon name="plus" size={24} />
        </Link>
        <TabLink tab={notes} />
        <TabLink tab={labs} />
      </nav>

      {open ? (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="sheet-enter absolute inset-y-0 left-0 flex w-72 flex-col bg-surface px-4 pb-6" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 24px)' }}>
            <div className="mb-4 px-3 font-serif text-[24px]">MedVault</div>
            <nav className="flex flex-col gap-1">
              {menuItems.map((t) => <RailLink key={t.to} tab={t} />)}
            </nav>
            <div className="mt-auto flex flex-col gap-1">
              <RailLink tab={{ to: '/settings', label: 'Settings', icon: 'settings' }} />
              <div className="flex items-center gap-3 px-3 py-2 text-[13px] text-mute"><Icon name="sync" size={18} /> Not connected yet</div>
            </div>
          </div>
        </div>
      ) : null}
    </ShellContext.Provider>
  )
}
