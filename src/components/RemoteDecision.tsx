import { useEffect, useRef, useState } from 'react'
import { GitProvider, useGitApi } from '@/store/GitContext'
import { divergedState } from '@/content/seeds'
import Terminal from './terminal/Terminal'
import Visualizer from './visualizer/Visualizer'

interface Row {
  tag: string
  intent: string
  cmd: string
  commands: string[]
  note: string
  danger?: boolean
}

const ROWS: Row[] = [
  {
    tag: '情形一',
    intent: '保留 X，也保留 Y（两边都要）',
    cmd: 'git pull --no-rebase origin bjr',
    commands: ['git branch -vv', 'git pull --no-rebase origin bjr'],
    note: 'merge：生成一个合并节点，历史呈分叉-汇合的图形，两边提交都在。',
  },
  {
    tag: '情形一·rebase',
    intent: '同上，但想要线性历史',
    cmd: 'git pull --rebase origin bjr',
    commands: ['git pull --rebase origin bjr'],
    note: 'rebase：把本地 2 个提交重放到远程的 1 个提交之后，历史拉成一条直线。',
  },
  {
    tag: '情形二',
    intent: '丢弃 X，只保留 Y（以本地覆盖远程）',
    cmd: 'git push --force-with-lease origin bjr',
    commands: ['git push --force-with-lease origin bjr'],
    note: '安全强推：把 origin/bjr 指针强制移到本地。远程若被他人更新过会拒绝，避免误删。',
    danger: true,
  },
  {
    tag: '情形三',
    intent: '保留 X，丢弃 Y（以远程覆盖本地）',
    cmd: 'git fetch && git reset --hard origin/bjr',
    commands: ['git fetch', 'git reset --hard origin/bjr'],
    note: '本地分支完全对齐远程，丢弃本地独有的 2 个提交（reflog 仍可找回）。',
    danger: true,
  },
  {
    tag: '进阶一',
    intent: '保留 X 和 Y-1（丢掉一个本地提交）',
    cmd: 'git reset --hard HEAD~1 → 回到情形一',
    commands: ['git reset --hard HEAD~1', 'git pull --no-rebase origin bjr'],
    note: '先丢掉最近一个本地提交，使本地只剩 1 个独有提交，再按情形一汇合。',
  },
]

function Inner() {
  const api = useGitApi()
  const [active, setActive] = useState<number | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const play = (i: number) => {
    clearTimers()
    setActive(i)
    api.getState().reset(divergedState())
    const { commands } = ROWS[i]
    commands.forEach((c, k) => {
      timers.current.push(
        setTimeout(() => api.getState().run(c), 350 + k * 900),
      )
    })
  }

  useEffect(() => {
    api.getState().reset(divergedState())
    return clearTimers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="my-6 rounded-card border border-border bg-[var(--surface-2)]/40 p-3 shadow-card sm:p-4">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="text-left text-muted">
              <th className="px-2 py-2 font-semibold">情形</th>
              <th className="px-2 py-2 font-semibold">意图</th>
              <th className="px-2 py-2 font-semibold">命令</th>
              <th className="px-2 py-2" />
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr
                key={r.tag}
                onClick={() => play(i)}
                className={`cursor-pointer border-t border-border transition-colors ${
                  active === i ? 'bg-accent-soft' : 'hover:bg-surface'
                }`}
              >
                <td className="px-2 py-2.5">
                  <span className={`chip ${r.danger ? 'bg-[#f43f5e1a] text-[#f43f5e]' : 'bg-accent-soft text-accent'}`}>
                    {r.tag}
                  </span>
                </td>
                <td className="px-2 py-2.5 text-text">{r.intent}</td>
                <td className="px-2 py-2.5">
                  <code className="font-mono text-[12.5px] text-accent">{r.cmd}</code>
                </td>
                <td className="px-2 py-2.5 text-right">
                  <span className="btn-ghost text-[12px]">▸ 演示</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {active !== null && (
        <div className="mt-2 animate-fade-up rounded-lg border-l-2 border-accent bg-accent-soft px-3 py-2 text-[13px] text-text">
          <b>{ROWS[active].tag}</b> · {ROWS[active].note}
        </div>
      )}

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Terminal minHeight={210} />
        <Visualizer showZones={false} />
      </div>

      <p className="mt-2.5 text-[12.5px] text-muted">
        初始状态：本地 <code className="text-accent">bjr</code> [origin/bjr: ahead 2, behind 1]。点任意行查看该意图对应的命令与 graph 变化。
      </p>
    </div>
  )
}

export default function RemoteDecision() {
  return (
    <GitProvider initial={divergedState()}>
      <Inner />
    </GitProvider>
  )
}
