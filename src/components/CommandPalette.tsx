import { useMemo, useState } from 'react'
import { COMMANDS, GROUP_LABEL, type CmdGroup, type CommandDef } from '@/content/commands'
import CommandCard from './CommandCard'

const GROUP_COLOR: Record<CmdGroup, string> = {
  single: '#10B981',
  multi: '#3B82F6',
  remote: '#8B5CF6',
  query: '#F59E0B',
}

export default function CommandPalette() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Record<CmdGroup, boolean>>({
    single: true,
    multi: true,
    remote: true,
    query: false,
  })
  const [selected, setSelected] = useState<string | null>(null)

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = q
      ? COMMANDS.filter((c) => c.cmd.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q))
      : COMMANDS
    const byGroup: Record<CmdGroup, CommandDef[]> = { single: [], multi: [], remote: [], query: [] }
    filtered.forEach((c) => byGroup[c.group].push(c))
    return byGroup
  }, [query])

  const toggle = (g: CmdGroup) => setOpen((o) => ({ ...o, [g]: !o[g] }))

  return (
    <div className="flex h-full flex-col rounded-card border border-border bg-surface shadow-card">
      <div className="border-b border-border p-3">
        <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-text">
          <span className="text-accent">⌘</span> 命令库 Palette
        </div>
        <div className="relative">
          <svg className="pointer-events-none absolute left-2.5 top-2.5 text-muted" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索命令…"
            className="w-full rounded-lg border border-border bg-[var(--surface-2)] py-1.5 pl-8 pr-2 text-[13px] text-text outline-none focus:border-accent"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {(Object.keys(groups) as CmdGroup[]).map((g) => {
          const items = groups[g]
          if (query && items.length === 0) return null
          return (
            <div key={g} className="mb-1">
              <button
                onClick={() => toggle(g)}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-[var(--surface-2)]"
              >
                <span className="h-2 w-2 rounded-full" style={{ background: GROUP_COLOR[g] }} />
                <span className="text-[13px] font-semibold text-text">{GROUP_LABEL[g]}</span>
                <span className="text-[11px] text-muted">{items.length}</span>
                <svg
                  className={`ml-auto text-muted transition-transform ${open[g] || query ? 'rotate-90' : ''}`}
                  width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>

              {(open[g] || query) && (
                <div className="mb-1 ml-1">
                  {items.map((c) => (
                    <div key={c.id}>
                      <button
                        onClick={() => setSelected(selected === c.id ? null : c.id)}
                        className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left font-mono text-[12.5px] transition-colors ${
                          selected === c.id ? 'bg-accent-soft text-accent' : 'text-text hover:bg-[var(--surface-2)]'
                        }`}
                      >
                        <span className="truncate">{c.cmd}</span>
                      </button>
                      {selected === c.id && (
                        <div className="my-1.5 ml-1 animate-fade-up rounded-xl border border-border bg-[var(--surface-2)]/50 p-3">
                          <CommandCard cmd={c} embedded />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
