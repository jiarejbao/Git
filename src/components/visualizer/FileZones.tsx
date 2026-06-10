import { AnimatePresence, motion } from 'framer-motion'
import { useGitStore } from '@/store/GitContext'
import type { FileEntry, GitState } from '@/git-engine/types'

function headTree(git: GitState): string[] {
  const head = git.detached ? git.HEAD : git.refs[git.HEAD]
  const c = git.commits.find((x) => x.hash === head)
  return c ? c.tree : []
}

const STATE_TAG: Record<string, string> = {
  untracked: '新',
  modified: '改',
  staged: '暂',
  deleted: '删',
}

function Chip({
  name,
  tag,
  color,
  layoutId,
}: {
  name: string
  tag?: string
  color: string
  layoutId?: string
}) {
  return (
    <motion.div
      layout
      layoutId={layoutId}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
      className="flex items-center gap-1.5 rounded-lg border bg-surface px-2.5 py-1.5 shadow-sm"
      style={{ borderColor: color }}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
      </svg>
      <span className="font-mono text-[12.5px] text-text">{name}</span>
      {tag && (
        <span className="rounded px-1 text-[10px] font-bold" style={{ background: color, color: '#fff' }}>
          {tag}
        </span>
      )}
    </motion.div>
  )
}

function Lane({
  label,
  en,
  color,
  children,
  empty,
}: {
  label: string
  en: string
  color: string
  children: React.ReactNode
  empty: boolean
}) {
  return (
    <div className="rounded-xl border border-border p-3" style={{ background: `${color}0d` }}>
      <div className="mb-2 flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
        <span className="text-[13px] font-semibold text-text">{label}</span>
        <span className="font-mono text-[10.5px] text-muted">{en}</span>
      </div>
      <div className="flex min-h-[36px] flex-wrap gap-2">
        <AnimatePresence mode="popLayout">{children}</AnimatePresence>
        {empty && <span className="self-center text-[12px] text-muted">—</span>}
      </div>
    </div>
  )
}

export default function FileZones() {
  const git = useGitStore((s) => s.git)
  const work = git.workingDir
  const index = git.index
  const repo = headTree(git)

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <Lane label="工作区" en="Working Directory" color="#3B82F6" empty={work.length === 0}>
        {work.map((f: FileEntry) => (
          <Chip key={`w-${f.name}`} layoutId={`chip-${f.name}`} name={f.name} tag={STATE_TAG[f.state]} color="#3B82F6" />
        ))}
      </Lane>

      <Lane label="暂存区" en="Staging / Index" color="#F59E0B" empty={index.length === 0}>
        {index.map((f: FileEntry) => (
          <Chip key={`s-${f.name}`} layoutId={`chip-${f.name}`} name={f.name} tag={STATE_TAG[f.state]} color="#F59E0B" />
        ))}
      </Lane>

      <Lane label="本地仓库" en="Committed Tree" color="#10B981" empty={repo.length === 0}>
        {repo.map((name) => (
          <Chip key={`r-${name}`} name={name} color="#10B981" />
        ))}
      </Lane>
    </div>
  )
}
