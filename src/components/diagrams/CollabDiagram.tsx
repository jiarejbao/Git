import { motion } from 'framer-motion'

const CENTER = { x: 190, y: 150 }
const DEVS = [
  { x: 50, y: 56, name: '你' },
  { x: 330, y: 70, name: '同事 A' },
  { x: 320, y: 250, name: '同事 B' },
  { x: 60, y: 250, name: '同事 C' },
]

export default function CollabDiagram() {
  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-card">
      <svg viewBox="0 0 380 300" className="w-full">
        {/* 连线 */}
        {DEVS.map((d, i) => (
          <line key={`l${i}`} x1={d.x} y1={d.y} x2={CENTER.x} y2={CENTER.y} stroke="var(--border)" strokeWidth={2} strokeDasharray="4 4" />
        ))}

        {/* 流动的小球：push（开发者→远程，绿） 与 pull（远程→开发者，紫） */}
        {DEVS.map((d, i) => (
          <g key={`f${i}`}>
            <motion.circle
              r={4.5}
              fill="#10B981"
              initial={{ cx: d.x, cy: d.y }}
              animate={{ cx: [d.x, CENTER.x], cy: [d.y, CENTER.y] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5, repeatDelay: 1.2 }}
            />
            <motion.circle
              r={4.5}
              fill="#8B5CF6"
              initial={{ cx: CENTER.x, cy: CENTER.y }}
              animate={{ cx: [CENTER.x, d.x], cy: [CENTER.y, d.y] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 + 1.4, repeatDelay: 1.2 }}
            />
          </g>
        ))}

        {/* 中心远程仓库 */}
        <g>
          <circle cx={CENTER.x} cy={CENTER.y} r={34} fill="#8B5CF6" opacity={0.12} />
          <circle cx={CENTER.x} cy={CENTER.y} r={24} fill="#8B5CF6" />
          <text x={CENTER.x} y={CENTER.y - 1} textAnchor="middle" fontSize={12} fontWeight={700} fill="#fff">
            origin
          </text>
          <text x={CENTER.x} y={CENTER.y + 12} textAnchor="middle" fontSize={9} fill="#fff" opacity={0.85}>
            远程仓库
          </text>
        </g>

        {/* 开发者节点 */}
        {DEVS.map((d, i) => (
          <g key={`d${i}`}>
            <circle cx={d.x} cy={d.y} r={20} fill="var(--surface)" stroke={i === 0 ? 'var(--accent)' : '#3B82F6'} strokeWidth={2.5} />
            <text x={d.x} y={d.y + 1} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--text)">
              {d.name}
            </text>
            <text x={d.x} y={d.y + 12} textAnchor="middle" fontSize={8} fill="var(--text-muted)">
              本地
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-2 flex items-center justify-center gap-5 text-[12px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-repo" /> push 本地 → 远程
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-remote" /> pull 远程 → 本地
        </span>
      </div>
    </div>
  )
}
