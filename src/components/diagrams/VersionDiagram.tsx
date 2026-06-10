import { useState } from 'react'

interface Snap {
  hash: string
  branch: string
  color: string
  msg: string
  diff: { sign: '+' | '-' | ' '; text: string }[]
}

const SNAPS: Snap[] = [
  {
    hash: 'a1b2c3d',
    branch: 'main',
    color: '#10B981',
    msg: '初始化登录页',
    diff: [
      { sign: '+', text: 'function login() {' },
      { sign: '+', text: '  return true' },
      { sign: '+', text: '}' },
    ],
  },
  {
    hash: 'e4f5a6b',
    branch: 'main',
    color: '#10B981',
    msg: '校验密码',
    diff: [
      { sign: ' ', text: 'function login(pw) {' },
      { sign: '-', text: '  return true' },
      { sign: '+', text: '  return verify(pw)' },
      { sign: ' ', text: '}' },
    ],
  },
  {
    hash: '9c8d7e6',
    branch: 'feature',
    color: '#8B5CF6',
    msg: '加入记住登录',
    diff: [
      { sign: ' ', text: 'function login(pw) {' },
      { sign: '+', text: '  if (remember) setCookie()' },
      { sign: ' ', text: '  return verify(pw)' },
      { sign: ' ', text: '}' },
    ],
  },
]

export default function VersionDiagram() {
  const [active, setActive] = useState(1)
  const snap = SNAPS[active]

  return (
    <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-[auto_28px_1fr]">
      {/* 左：分支 + 节点 */}
      <div className="rounded-card border border-border bg-surface p-4 shadow-card">
        <div className="mb-3 text-[12.5px] font-semibold text-muted">分支 + 节点</div>
        <svg width="170" height="200" className="overflow-visible">
          {SNAPS.map((s, i) => {
            const y = 30 + i * 64
            const next = SNAPS[i + 1]
            return (
              <g key={s.hash}>
                {next && (
                  <line
                    x1={28}
                    y1={y}
                    x2={next.branch === s.branch ? 28 : 60}
                    y2={30 + (i + 1) * 64}
                    stroke={next.color}
                    strokeWidth={2.5}
                  />
                )}
              </g>
            )
          })}
          {SNAPS.map((s, i) => {
            const y = 30 + i * 64
            const x = s.branch === 'feature' ? 60 : 28
            const isActive = i === active
            return (
              <g key={s.hash} className="cursor-pointer" onClick={() => setActive(i)}>
                {isActive && <circle cx={x} cy={y} r={13} fill="none" stroke="var(--accent)" strokeWidth={2} />}
                <circle cx={x} cy={y} r={9} fill={s.color} stroke="var(--surface)" strokeWidth={2.5} />
                <text x={x + 22} y={y - 2} fontSize={12} className="font-mono" fill="var(--text-muted)">
                  {s.hash}
                </text>
                <text x={x + 22} y={y + 13} fontSize={12} fill="var(--text)">
                  {s.msg}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* 中：＋ */}
      <div className="hidden items-center justify-center md:flex">
        <span className="text-h2 font-bold text-accent">＋</span>
      </div>

      {/* 右：diff */}
      <div className="overflow-hidden rounded-card border border-[#30363d] bg-[var(--code-bg)] shadow-card">
        <div className="flex items-center justify-between border-b border-[#21262d] px-4 py-2.5">
          <span className="font-mono text-[12px] text-[#8b949e]">login.js · {snap.hash}</span>
          <span className="chip text-[11px]" style={{ background: `${snap.color}22`, color: snap.color }}>
            {snap.branch}
          </span>
        </div>
        <pre className="overflow-x-auto px-3 py-3 font-mono text-[13px] leading-relaxed">
          {snap.diff.map((l, i) => (
            <div
              key={i}
              className="px-1"
              style={{
                background: l.sign === '+' ? 'rgba(46,160,67,.15)' : l.sign === '-' ? 'rgba(248,81,73,.15)' : 'transparent',
                color: l.sign === '+' ? '#7ee787' : l.sign === '-' ? '#ff7b72' : '#c9d1d9',
              }}
            >
              <span className="mr-2 select-none opacity-60">{l.sign}</span>
              {l.text}
            </div>
          ))}
        </pre>
      </div>
    </div>
  )
}
