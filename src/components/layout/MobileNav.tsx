import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PAGES } from '@/lib/nav'
import ThemeToggle from '../ThemeToggle'
import BrandMark from '../BrandMark'

export default function MobileNav() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const current = PAGES.find((p) => p.path === pathname) ?? PAGES[0]

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-surface/90 px-4 py-3 backdrop-blur-md lg:hidden">
      <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
        <BrandMark size={28} />
        <span className="text-[14px] font-bold">Git 教学</span>
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="菜单"
          className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-surface text-text"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
          </svg>
        </button>
      </div>

      {open && (
        <div className="absolute inset-x-0 top-full border-b border-border bg-surface p-3 shadow-card-lg">
          {PAGES.map((p) => (
            <Link
              key={p.path}
              to={p.path}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
                p.path === pathname ? 'bg-accent-soft text-accent' : 'text-text'
              }`}
            >
              <span className="grid h-6 w-6 place-items-center rounded-md bg-[var(--surface-2)] text-[11px] font-bold">
                {p.index}
              </span>
              <span className="text-[14px] font-semibold">{p.title}</span>
              <span className="text-[12px] text-muted">· {p.subtitle}</span>
            </Link>
          ))}
        </div>
      )}
    </header>
  )
}
