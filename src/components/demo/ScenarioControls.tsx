import { useEffect, useRef, useState } from 'react'
import { useGitApi } from '@/store/GitContext'
import { buildState, initialFor, type Scenario } from '@/lib/scenarios'

interface Props {
  scenarios: Scenario[]
  /** 复位时回到的命令序列（无场景时用） */
  resetTo?: string[]
}

export default function ScenarioControls({ scenarios, resetTo }: Props) {
  const api = useGitApi()
  const [active, setActive] = useState(0)
  const [step, setStep] = useState(0)
  const [note, setNote] = useState<string>('')
  const [playing, setPlaying] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const scenario = scenarios[active]

  const loadScenario = (sc: Scenario | undefined) => {
    stop()
    if (sc) {
      api.getState().reset(initialFor(sc))
    } else {
      api.getState().reset(buildState(resetTo))
    }
    setStep(0)
    setNote('')
  }

  // 切换场景时重新载入
  useEffect(() => {
    loadScenario(scenario)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  const stop = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setPlaying(false)
  }

  const runStep = (i: number): boolean => {
    if (!scenario || i >= scenario.steps.length) return false
    const s = scenario.steps[i]
    api.getState().run(s.cmd)
    setNote(s.note ?? '')
    setStep(i + 1)
    return true
  }

  const next = () => {
    stop()
    runStep(step)
  }

  const playAll = () => {
    if (playing) {
      stop()
      return
    }
    setPlaying(true)
    let i = step
    const tick = () => {
      const has = runStep(i)
      i++
      if (has && scenario && i < scenario.steps.length) {
        timer.current = setTimeout(tick, 1100)
      } else {
        setPlaying(false)
        timer.current = null
      }
    }
    tick()
  }

  useEffect(() => () => stop(), [])

  if (!scenario) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => loadScenario(undefined)} className="btn-ghost">
          ↻ 重置
        </button>
        <span className="text-[12.5px] text-muted">自由模式：直接在终端输入命令探索。</span>
      </div>
    )
  }

  const done = step >= scenario.steps.length

  return (
    <div className="flex flex-col gap-2.5">
      {scenarios.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {scenarios.map((sc, i) => (
            <button
              key={sc.id}
              onClick={() => setActive(i)}
              className={`rounded-lg px-2.5 py-1 text-[12.5px] font-medium transition-colors ${
                i === active ? 'bg-accent text-white' : 'border border-border bg-surface text-muted hover:text-text'
              }`}
            >
              {sc.title}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button onClick={next} disabled={done} className="btn-primary disabled:opacity-40">
          ▸ 下一步{!done && <span className="ml-1 opacity-70">({step}/{scenario.steps.length})</span>}
        </button>
        <button onClick={playAll} className="btn-ghost">
          {playing ? '⏸ 暂停' : '⏩ 自动播放'}
        </button>
        <button onClick={() => loadScenario(scenario)} className="btn-ghost">
          ↻ 重置
        </button>
        {done && <span className="text-[12.5px] font-medium text-repo">✓ 演示完成</span>}
      </div>

      {scenario.desc && step === 0 && <p className="text-[13px] text-muted">{scenario.desc}</p>}
      {note && (
        <div className="rounded-lg border-l-2 border-accent bg-accent-soft px-3 py-2 text-[13px] text-text">{note}</div>
      )}
    </div>
  )
}
