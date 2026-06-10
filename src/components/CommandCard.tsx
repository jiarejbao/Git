import { useState } from 'react'
import type { CommandDef } from '@/content/commands'
import ZoneBadges from './ZoneBadges'
import { useGitApi } from '@/store/GitContext'

export default function CommandCard({ cmd, embedded = false }: { cmd: CommandDef; embedded?: boolean }) {
  const api = useGitApi()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd.cmd)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      /* noop */
    }
  }

  return (
    <div className={embedded ? '' : 'card p-4'}>
      <div className="flex items-start justify-between gap-3">
        <code className="font-mono text-[13.5px] font-medium text-accent">{cmd.cmd}</code>
        <button onClick={copy} className="shrink-0 rounded-md border border-border px-1.5 py-0.5 text-[11px] text-muted hover:text-text">
          {copied ? '✓' : '复制'}
        </button>
      </div>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{cmd.summary}</p>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <ZoneBadges work={cmd.zones.work} stage={cmd.zones.stage} repo={cmd.zones.repo} />
        <span className="chip bg-[var(--surface-2)] text-muted">graph：{cmd.zones.graph}</span>
      </div>

      {cmd.example && (
        <pre className="mt-2.5 overflow-x-auto rounded-lg bg-[var(--code-bg)] px-3 py-2 font-mono text-[12px] text-[#c9d1d9]">
          {cmd.example}
        </pre>
      )}

      <div className="mt-3 flex gap-2">
        <button onClick={() => api.getState().inject(cmd.insert)} className="btn-ghost text-[12.5px]">
          ⌨ 插入终端
        </button>
        {cmd.run && (
          <button onClick={() => api.getState().run(cmd.run!)} className="btn-primary text-[12.5px]">
            ▸ 在演示中运行
          </button>
        )}
      </div>
    </div>
  )
}
