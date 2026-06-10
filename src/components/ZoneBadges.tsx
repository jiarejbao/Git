import type { ZoneMark } from '@/content/commands'

const MARK_LABEL: Record<ZoneMark, string> = { r: '读', w: '写', '-': '—' }

function Badge({ label, mark, color }: { label: string; mark: ZoneMark; color: string }) {
  const active = mark !== '-'
  return (
    <span
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium"
      style={{
        background: active ? `${color}1a` : 'var(--surface-2)',
        color: active ? color : 'var(--text-muted)',
        border: `1px solid ${active ? `${color}55` : 'var(--border)'}`,
      }}
      title={`${label}：${mark === 'r' ? '读取' : mark === 'w' ? '写入' : '不涉及'}`}
    >
      {label}
      <span className="font-bold">{MARK_LABEL[mark]}</span>
    </span>
  )
}

export default function ZoneBadges({
  work,
  stage,
  repo,
}: {
  work: ZoneMark
  stage: ZoneMark
  repo: ZoneMark
}) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      <Badge label="工作区" mark={work} color="#3B82F6" />
      <Badge label="暂存区" mark={stage} color="#F59E0B" />
      <Badge label="仓库" mark={repo} color="#10B981" />
    </span>
  )
}
