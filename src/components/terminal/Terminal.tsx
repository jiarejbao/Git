import { useEffect, useMemo, useRef, useState } from 'react'
import { useGitStore } from '@/store/GitContext'
import type { OutputLine } from '@/git-engine/types'
import { highlightBashLine } from '@/lib/highlight'

const TONE_CLASS: Record<string, string> = {
  default: 'text-[#c9d1d9]',
  muted: 'text-[#8b949e]',
  success: 'text-[#7ee787]',
  warning: 'text-[#e3b341]',
  error: 'text-[#ff7b72]',
  accent: 'text-[#ff9e64]',
  work: 'text-[#79c0ff]',
  stage: 'text-[#e3b341]',
  repo: 'text-[#7ee787]',
  remote: 'text-[#d2a8ff]',
}

const COMPLETIONS = [
  'git status', 'git add .', 'git add ', 'git commit -m ""', 'git commit -am ""',
  'git log --oneline --graph --all', 'git log --oneline', 'git branch', 'git branch -vv',
  'git switch ', 'git switch -c ', 'git checkout -b ', 'git merge ', 'git rebase ',
  'git cherry-pick ', 'git restore ', 'git restore --staged ', 'git reset --hard ',
  'git reset --soft ', 'git reset --mixed ', 'git push', 'git push -u origin main',
  'git push --force-with-lease', 'git fetch', 'git pull', 'git pull --rebase',
  'git remote -v', 'git revert ', 'touch ', 'edit ', 'ls', 'clear',
]

export default function Terminal({
  prompt = 'you@git',
  branchLabel,
  className = '',
  placeholder = '输入 git 命令，回车执行（输入 help 看支持列表）',
  minHeight = 240,
}: {
  prompt?: string
  branchLabel?: string
  className?: string
  placeholder?: string
  minHeight?: number
}) {
  const history = useGitStore((s) => s.history)
  const run = useGitStore((s) => s.run)
  const injected = useGitStore((s) => s.injected)
  const headBranch = useGitStore((s) => (s.git.detached ? 'HEAD' : s.git.HEAD))
  const initialized = useGitStore((s) => s.git.initialized)

  const [input, setInput] = useState('')
  const [cursor, setCursor] = useState(-1) // 命令历史回溯位置
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const pastInputs = useMemo(() => history.map((h) => h.input), [history])
  const branch = branchLabel ?? (initialized ? headBranch : '')

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [history])

  // 来自 CommandCard 的「插入终端」
  useEffect(() => {
    if (injected.token === 0) return
    setInput(injected.text)
    const el = inputRef.current
    if (el) {
      el.focus()
      // 把光标放到引号中间（若命令以 "" 结尾）
      requestAnimationFrame(() => {
        const pos = injected.text.endsWith('""') ? injected.text.length - 1 : injected.text.length
        el.setSelectionRange(pos, pos)
      })
    }
  }, [injected.token])

  const submit = () => {
    if (!input.trim()) return
    run(input)
    setInput('')
    setCursor(-1)
  }

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      submit()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!pastInputs.length) return
      const next = cursor === -1 ? pastInputs.length - 1 : Math.max(0, cursor - 1)
      setCursor(next)
      setInput(pastInputs[next])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (cursor === -1) return
      const next = cursor + 1
      if (next >= pastInputs.length) {
        setCursor(-1)
        setInput('')
      } else {
        setCursor(next)
        setInput(pastInputs[next])
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const match = COMPLETIONS.find((c) => c.startsWith(input) && c !== input)
      if (match) setInput(match)
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      run('clear')
    }
  }

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-code border border-[#30363d] bg-[var(--code-bg)] ${className}`}
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex items-center gap-2 border-b border-[#21262d] px-3 py-2">
        <span className="flex gap-1.5">
          <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
          <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
          <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
        </span>
        <span className="ml-1 font-mono text-[12px] text-[#8b949e]">
          模拟终端 {branch && <span className="text-[#7ee787]">· {branch}</span>}
        </span>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-3.5 py-3 font-mono text-code leading-[1.6]"
        style={{ minHeight }}
      >
        {history.length === 0 && (
          <div className="select-none text-[#6e7681]">
            # 试试：touch app.js → git add app.js → git commit -m "init"
          </div>
        )}
        {history.map((entry) => (
          <div key={entry.id} className="mb-1.5">
            <div className="flex gap-2">
              <Prompt user={prompt} />
              <span className="break-all">{highlightBashLine(entry.input, 0)}</span>
            </div>
            {entry.output.map((ln, i) => (
              <OutputRow key={i} ln={ln} />
            ))}
          </div>
        ))}

        <div className="flex items-center gap-2">
          <Prompt user={prompt} />
          <div className="relative flex-1">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              placeholder={history.length === 0 ? placeholder : ''}
              className="w-full bg-transparent font-mono text-code text-[#e6edf3] caret-[#7ee787] outline-none placeholder:text-[#6e7681]"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function Prompt({ user }: { user: string }) {
  return (
    <span className="shrink-0 select-none">
      <span className="text-[#7ee787]">{user}</span>
      <span className="text-[#8b949e]">:</span>
      <span className="text-[#79c0ff]">~/repo</span>
      <span className="text-[#8b949e]">$</span>
    </span>
  )
}

function OutputRow({ ln }: { ln: OutputLine }) {
  const cls = TONE_CLASS[ln.tone ?? 'default'] ?? TONE_CLASS.default
  return <div className={`whitespace-pre-wrap break-all ${cls}`}>{ln.text}</div>
}
