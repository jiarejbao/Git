import { Fragment, type ReactNode } from 'react'

// 轻量 bash/git 高亮：够教学用，无需引入 Shiki 这类重依赖。
const GIT_SUBCOMMANDS = new Set([
  'init', 'clone', 'add', 'status', 'commit', 'restore', 'reset', 'rm', 'log', 'show',
  'diff', 'branch', 'checkout', 'switch', 'merge', 'rebase', 'cherry-pick', 'remote',
  'push', 'fetch', 'pull', 'reflog', 'revert', 'config', 'stash', 'tag', 'blame',
])
const SHELL_PROGRAMS = new Set([
  'git', 'ssh', 'ssh-keygen', 'ssh-add', 'eval', 'cat', 'brew', 'apt', 'sudo', 'dnf',
  'pacman', 'yum', 'winget', 'choco', 'xcode-select', 'pbcopy', 'touch', 'edit', 'ls',
  'echo', 'cd', 'mkdir',
])

export function highlightBashLine(lineRaw: string, key: number): ReactNode {
  const commentIdx = findCommentStart(lineRaw)
  const code = commentIdx === -1 ? lineRaw : lineRaw.slice(0, commentIdx)
  const comment = commentIdx === -1 ? '' : lineRaw.slice(commentIdx)

  const pieces = splitKeepSpaces(code)
  let wordIndex = 0 // 第几个「实词」（非空白）
  let lastWord: string | null = null

  const nodes = pieces.map((tk, i) => {
    if (/^\s+$/.test(tk)) return <Fragment key={i}>{tk}</Fragment>
    const cls = classify(tk, wordIndex, lastWord)
    wordIndex++
    lastWord = tk
    return (
      <span key={i} className={cls}>
        {tk}
      </span>
    )
  })

  return (
    <span key={key}>
      {nodes}
      {comment && <span className="text-[#6e7681]">{comment}</span>}
    </span>
  )
}

function classify(token: string, wordIndex: number, lastWord: string | null): string {
  if (token.startsWith('"') || token.startsWith("'")) return 'text-[#a5d6ff]' // string
  if (token.startsWith('-')) return 'text-[#d2a8ff]' // flag
  if (token.startsWith('$')) return 'text-[#79c0ff]' // var/prompt
  if (lastWord === 'git' && GIT_SUBCOMMANDS.has(token)) return 'text-[#7ee787] font-medium' // subcommand
  if (wordIndex === 0 && SHELL_PROGRAMS.has(token)) return 'text-[#ff7b72] font-medium' // program
  return 'text-[#c9d1d9]'
}

function findCommentStart(line: string): number {
  let inStr: string | null = null
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inStr) {
      if (ch === inStr) inStr = null
    } else if (ch === '"' || ch === "'") {
      inStr = ch
    } else if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
      return i
    }
  }
  return -1
}

function splitKeepSpaces(s: string): string[] {
  const out: string[] = []
  let cur = ''
  let quote: string | null = null
  const flush = () => {
    if (cur) out.push(cur)
    cur = ''
  }
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (quote) {
      cur += ch
      if (ch === quote) {
        quote = null
        flush()
      }
    } else if (ch === '"' || ch === "'") {
      flush()
      quote = ch
      cur = ch
    } else if (/\s/.test(ch)) {
      flush()
      let sp = ch
      while (i + 1 < s.length && /\s/.test(s[i + 1])) sp += s[++i]
      out.push(sp)
    } else {
      cur += ch
    }
  }
  flush()
  return out
}
