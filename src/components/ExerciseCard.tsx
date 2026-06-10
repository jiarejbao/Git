import { useEffect, useState } from 'react'
import type { Exercise } from '@/content/exercises'
import CodeBlock from './CodeBlock'
import DemoCard from './demo/DemoCard'

const STORE_KEY = 'gitteach-exercises'

function readDone(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || '{}')
  } catch {
    return {}
  }
}

function Stars({ n }: { n: number }) {
  return (
    <span className="text-accent" title={`难度 ${n} 星`}>
      {'★'.repeat(n)}
      <span className="text-muted">{'★'.repeat(Math.max(0, 4 - n))}</span>
    </span>
  )
}

export default function ExerciseCard({ ex }: { ex: Exercise }) {
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    setDone(!!readDone()[ex.id])
  }, [ex.id])

  const toggle = () => {
    const next = !open
    setOpen(next)
    if (next && !done) {
      const map = readDone()
      map[ex.id] = true
      localStorage.setItem(STORE_KEY, JSON.stringify(map))
      setDone(true)
    }
  }

  return (
    <div id={`ex${ex.index}`} className="card scroll-mt-24 overflow-hidden">
      {/* 题目区 */}
      <div className="p-5">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-[14px] font-bold text-white">
            {ex.index}
          </span>
          <h3 className="text-h3 font-semibold text-text">实战 {ex.index} · {ex.title}</h3>
          <Stars n={ex.stars} />
          <span className="chip bg-[var(--surface-2)] text-muted">{ex.ref}</span>
          {done && <span className="chip bg-repo/10 text-repo">✓ 已展开</span>}
        </div>

        <div className="prose-zh">
          <p className="!mt-0 text-[15px]">
            <span className="mr-1.5 font-semibold text-text">【题目】</span>
            {ex.problem}
          </p>
        </div>

        <div className="mt-3">
          <div className="mb-1.5 text-[12.5px] font-medium text-muted">【初始状态】</div>
          <pre className="overflow-x-auto rounded-code border border-[#30363d] bg-[var(--code-bg)] px-4 py-3 font-mono text-[12.5px] leading-relaxed text-[#7ee787]">
            {ex.initialGraph}
          </pre>
        </div>

        <button onClick={toggle} className="btn-primary mt-4">
          <span className={`mr-1.5 inline-block transition-transform ${open ? 'rotate-90' : ''}`}>▸</span>
          {open ? '收起答案' : '展开答案'}
        </button>
      </div>

      {/* 答案区 */}
      {open && (
        <div className="animate-fade-up border-t border-border bg-[var(--surface-2)]/30 p-5">
          <div className="prose-zh">
            <p className="!mt-0">
              <span className="mr-1.5 font-semibold text-accent">思路</span>
              {ex.idea}
            </p>
          </div>

          <div className="mt-3">
            <div className="mb-1.5 text-[12.5px] font-medium text-muted">命令</div>
            <CodeBlock code={ex.commands} />
          </div>

          <div className="mt-4">
            <div className="mb-1 text-[12.5px] font-medium text-muted">在演示中重放 —— 单步执行，看 graph 实时变化</div>
            <DemoCard scenarios={[ex.scenario]} showZones={ex.scenario.id === 'ex1' || ex.scenario.id === 'ex2'} terminalMinHeight={200} />
          </div>
        </div>
      )}
    </div>
  )
}
