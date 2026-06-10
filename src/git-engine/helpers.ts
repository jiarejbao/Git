import type { Commit, GitState, OutputLine } from './types'

const HEX = '0123456789abcdef'

/** 基于自增计数器生成稳定、可复现的短哈希（非随机，便于教学重放） */
export function genHash(seq: number, salt = ''): string {
  let h = 0x811c9dc5
  const str = `${seq}:${salt}:gitteach`
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  let out = ''
  let x = h >>> 0
  for (let i = 0; i < 7; i++) {
    out += HEX[x & 0xf]
    x = Math.floor(x / 16) + (i + 1) * 17
  }
  return out
}

export function clone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

export function line(text: string, tone: OutputLine['tone'] = 'default'): OutputLine {
  return { text, tone }
}

/** 当前所在分支名；detached 时返回 null */
export function currentBranch(state: GitState): string | null {
  return state.detached ? null : state.HEAD
}

/** HEAD 当前指向的 commit hash（无提交时返回 null） */
export function headHash(state: GitState): string | null {
  if (state.detached) return state.HEAD
  return state.refs[state.HEAD] ?? null
}

export function commitByHash(state: GitState, hash: string | null): Commit | null {
  if (!hash) return null
  return state.commits.find((c) => c.hash === hash) ?? null
}

export function remoteCommitByHash(state: GitState, hash: string | null): Commit | null {
  if (!hash) return null
  return state.remote.commits.find((c) => c.hash === hash) ?? null
}

/** 收集某 commit 的全部祖先（含自身） */
export function ancestors(commits: Commit[], hash: string | null): Set<string> {
  const set = new Set<string>()
  if (!hash) return set
  const byHash = new Map(commits.map((c) => [c.hash, c]))
  const stack = [hash]
  while (stack.length) {
    const h = stack.pop()!
    if (set.has(h)) continue
    set.add(h)
    const c = byHash.get(h)
    if (c) stack.push(...c.parents)
  }
  return set
}

export function isAncestor(commits: Commit[], maybeAncestor: string, of: string): boolean {
  return ancestors(commits, of).has(maybeAncestor)
}

/**
 * 解析一个 ref 字符串为 commit hash。
 * 支持：分支名 / HEAD / HEAD~n / HEAD^ / origin/xxx / 7位哈希前缀
 */
export function resolveRef(state: GitState, ref: string): string | null {
  if (!ref) return null
  // HEAD 及其相对引用
  const relMatch = ref.match(/^(HEAD|@)((?:[~^]\d*)*)$/)
  if (relMatch) {
    let h = headHash(state)
    const steps = parseRelative(relMatch[2])
    for (let i = 0; i < steps && h; i++) {
      const c = commitByHash(state, h)
      h = c?.parents[0] ?? null
    }
    return h
  }
  // 分支名 ~n
  const branchRel = ref.match(/^([\w/.\-]+?)((?:[~^]\d+)*)$/)
  if (branchRel) {
    const base = branchRel[1]
    let h: string | null = null
    if (state.refs[base] !== undefined) h = state.refs[base]
    else if (state.remoteTracking[base] !== undefined) h = state.remoteTracking[base]
    else if (state.commits.some((c) => c.hash === base || c.hash.startsWith(base)))
      h = state.commits.find((c) => c.hash === base || c.hash.startsWith(base))!.hash
    if (h) {
      const steps = parseRelative(branchRel[2])
      for (let i = 0; i < steps && h; i++) {
        const c = commitByHash(state, h)
        h = c?.parents[0] ?? null
      }
      return h
    }
  }
  // 纯哈希前缀
  const byPrefix = state.commits.find((c) => c.hash === ref || c.hash.startsWith(ref))
  return byPrefix?.hash ?? null
}

function parseRelative(suffix: string): number {
  if (!suffix) return 0
  let n = 0
  const matches = suffix.match(/[~^]\d*/g) ?? []
  for (const m of matches) {
    n += m.length > 1 ? parseInt(m.slice(1), 10) : 1
  }
  return n
}

/** 取分支提示标签（用于在 graph 上标注一个 commit 上挂着哪些 ref） */
export function refsAtCommit(state: GitState, hash: string): string[] {
  const labels: string[] = []
  for (const [name, h] of Object.entries(state.refs)) {
    if (h === hash) labels.push(name)
  }
  for (const [name, h] of Object.entries(state.remoteTracking)) {
    if (h === hash) labels.push(name)
  }
  return labels
}
