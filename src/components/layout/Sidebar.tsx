import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { PAGES } from '@/lib/nav'
import ThemeToggle from '../ThemeToggle'
import BrandMark from '../BrandMark'

export default function Sidebar() {
  const { pathname } = useLocation()
  const current = PAGES.find((p) => p.path === pathname) ?? PAGES[0]
  const [activeSection, setActiveSection] = useState<string>('')

  // 锚点滚动监听（scrollspy）
  useEffect(() => {
    const ids = current.sections.map((s) => s.id)
    const handler = () => {
      let best = ids[0]
      let bestTop = Number.NEGATIVE_INFINITY
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        const top = el.getBoundingClientRect().top - 120
        if (top <= 0 && top > bestTop) {
          bestTop = top
          best = id
        }
      }
      setActiveSection(best)
    }
    handler()
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [current])

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-border bg-surface/80 backdrop-blur-md lg:flex">
      <Link to="/" className="flex items-center gap-3 px-6 pb-4 pt-6">
        <BrandMark />
        <div className="leading-tight">
          <div className="text-[15px] font-bold text-text">Git 交互式教学</div>
          <div className="text-[12px] text-muted">看见每一次提交</div>
        </div>
      </Link>

      <nav className="flex-1 overflow-y-auto px-3 pb-6">
        {PAGES.map((page) => {
          const active = page.path === pathname
          return (
            <div key={page.path} className="mb-1">
              <Link
                to={page.path}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                  active ? 'bg-accent-soft text-accent' : 'text-text hover:bg-[var(--surface-2)]'
                }`}
              >
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[12px] font-bold ${
                    active ? 'bg-accent text-white' : 'bg-[var(--surface-2)] text-muted group-hover:text-text'
                  }`}
                >
                  {page.index}
                </span>
                <span className="flex flex-col">
                  <span className="text-[14px] font-semibold leading-tight">{page.title}</span>
                  <span className="text-[11.5px] text-muted">{page.subtitle}</span>
                </span>
              </Link>

              {active && (
                <ul className="ml-[26px] mt-1 space-y-0.5 border-l border-border pl-3">
                  {page.sections.map((s) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        className={`block rounded-md px-2 py-1 text-[12.5px] transition-colors ${
                          activeSection === s.id
                            ? 'font-medium text-accent'
                            : 'text-muted hover:text-text'
                        }`}
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </nav>

      <div className="flex items-center justify-between border-t border-border px-5 py-4">
        <span className="text-[12px] text-muted">浅色 / 深色</span>
        <ThemeToggle />
      </div>
    </aside>
  )
}
