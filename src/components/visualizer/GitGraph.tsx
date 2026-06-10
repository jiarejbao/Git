import { useEffect, useMemo, useRef } from 'react'
import { useGitStore } from '@/store/GitContext'
import { GEOM, layoutGraph, type GEdge } from '@/lib/graphLayout'

function edgePath(e: GEdge): string {
  if (Math.abs(e.x1 - e.x2) < 0.5) return `M ${e.x1} ${e.y1} L ${e.x2} ${e.y2}`
  const my = (e.y1 + e.y2) / 2
  return `M ${e.x1} ${e.y1} C ${e.x1} ${my}, ${e.x2} ${my}, ${e.x2} ${e.y2}`
}

interface PillSpec {
  text: string
  fill: string
  filled?: boolean
}

function pillWidth(text: string): number {
  return 13 + text.length * 7.2
}

export default function GitGraph() {
  const git = useGitStore((s) => s.git)
  const animToken = useGitStore((s) => s.animToken)
  const scrollRef = useRef<HTMLDivElement>(null)

  const layout = useMemo(() => layoutGraph(git.commits), [git.commits])

  const { localByHash, remoteByHash, headHash, headBranch } = useMemo(() => {
    const localByHash: Record<string, string[]> = {}
    const remoteByHash: Record<string, string[]> = {}
    for (const [name, h] of Object.entries(git.refs)) (localByHash[h] ??= []).push(name)
    for (const [name, h] of Object.entries(git.remoteTracking)) (remoteByHash[h] ??= []).push(name)
    const headHash = git.detached ? git.HEAD : git.refs[git.HEAD]
    return { localByHash, remoteByHash, headHash, headBranch: git.detached ? null : git.HEAD }
  }, [git])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [animToken])

  const labelX = layout.width + 16
  const svgWidth = labelX + 340
  const svgHeight = layout.height + 8

  if (git.commits.length === 0) {
    return (
      <div className="grid min-h-[160px] place-items-center rounded-xl border border-dashed border-border bg-[var(--surface-2)]/40 text-center">
        <div className="text-[13px] text-muted">
          还没有提交。<span className="font-mono text-repo">git commit</span> 后，这里会长出节点。
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-[var(--surface-2)]/30">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-[12.5px] font-semibold text-text">提交历史 git graph</span>
        <span className="flex items-center gap-3 text-[11px] text-muted">
          <Legend color="var(--accent)" text="HEAD" />
          <Legend color="#10B981" text="本地分支" />
          <Legend color="#8B5CF6" text="远程 origin" />
        </span>
      </div>
      <div ref={scrollRef} className="max-h-[320px] overflow-auto p-1">
        <svg width={svgWidth} height={svgHeight} className="block">
          {layout.edges.map((e, i) => (
            <path key={i} d={edgePath(e)} fill="none" stroke={e.color} strokeWidth={2} strokeLinecap="round" opacity={0.9} />
          ))}

          {layout.nodes.map((n) => {
            const isHead = n.hash === headHash
            const pills: PillSpec[] = []
            if (isHead) pills.push({ text: headBranch ? `HEAD → ${headBranch}` : 'HEAD', fill: 'var(--accent)', filled: true })
            for (const l of localByHash[n.hash] ?? []) if (l !== headBranch) pills.push({ text: l, fill: '#10B981' })
            for (const r of remoteByHash[n.hash] ?? []) pills.push({ text: r, fill: '#8B5CF6' })

            // 预计算每个 pill 的 x
            let cx = labelX
            const placed = pills.map((p) => {
              const w = pillWidth(p.text)
              const at = cx
              cx += w + 6
              return { ...p, x: at, w }
            })

            return (
              <g key={n.hash}>
                {isHead && <circle cx={n.x} cy={n.y} r={GEOM.r + 4} fill="none" stroke="var(--accent)" strokeWidth={2} opacity={0.7} />}
                <circle cx={n.x} cy={n.y} r={GEOM.r} fill={n.color} stroke="var(--surface)" strokeWidth={2.5} />

                {placed.map((p, i) => (
                  <g key={i} transform={`translate(${p.x}, ${n.y})`}>
                    <rect x={0} y={-9} width={p.w} height={18} rx={5} fill={p.filled ? p.fill : `${p.fill}22`} stroke={p.fill} strokeWidth={1.2} />
                    <text x={p.w / 2} y={4} textAnchor="middle" fontSize={10.5} className="font-mono" fill={p.filled ? '#fff' : p.fill}>
                      {p.text}
                    </text>
                  </g>
                ))}

                <text x={cx + 2} y={n.y + 4} className="font-mono" fontSize={11} fill="var(--text-muted)">
                  {n.hash}
                </text>
                <text x={cx + 58} y={n.y + 4} fontSize={12} fill="var(--text)">
                  {truncate(n.commit.message, 28)}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n - 1) + '…' : s
}

function Legend({ color, text }: { color: string; text: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      {text}
    </span>
  )
}
