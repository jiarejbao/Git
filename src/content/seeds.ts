import { createInitialState } from '@/git-engine/engine'
import type { Commit, GitState } from '@/git-engine/types'

function mk(seq: number, hash: string, message: string, parents: string[], tree: string[]): Commit {
  return { hash, message, author: '彭若涵', parents, lane: 'bjr', tree, seq }
}

/**
 * 远程历史分叉的初始状态：本地 bjr 领先 2、落后 1（已 fetch，可见分叉）。
 *   base ── c1 ──┬── L1 ── L2   (本地 bjr，ahead 2)
 *               └── R1          (origin/bjr，behind 1)
 */
export function divergedState(): GitState {
  const s = createInitialState()
  s.initialized = true
  s.remoteUrl = 'git@github.com:bjr/demo.git'
  s.HEAD = 'bjr'

  const base = mk(1, 'a1b2c3d', '项目初始化', [], ['index.html'])
  const c1 = mk(2, 'c4d5e6f', '完成基础功能', ['a1b2c3d'], ['index.html', 'app.js'])
  const r1 = mk(3, '7a90bce', '远程：更新文档', ['c4d5e6f'], ['index.html', 'app.js', 'README.md'])
  const l1 = mk(4, 'd11e22f', '本地：修复登录 bug', ['c4d5e6f'], ['index.html', 'app.js'])
  const l2 = mk(5, 'e33f44a', '本地：补充单元测试', ['d11e22f'], ['index.html', 'app.js', 'login.test.js'])

  s.commits = [base, c1, r1, l1, l2]
  s.refs = { bjr: l2.hash }
  s.remote = { commits: [{ ...base }, { ...c1 }, { ...r1 }], refs: { bjr: r1.hash } }
  s.remoteTracking = { 'origin/bjr': r1.hash }
  s.upstream = { bjr: 'origin/bjr' }
  s.seqCounter = 5
  return s
}

/**
 * 远程历史被 force-merge 整体改写：本地有独有提交，origin/bjr 是基底不同的新历史。
 *   old-base ── m1 ── m2        (本地，基于旧基底)
 *   new-base ── n1 ── n2        (origin/bjr，被改写后的新历史 + 新增)
 * 已 fetch，故新远程历史在 graph 中可见。
 */
export function rewrittenRemoteState(): GitState {
  const s = createInitialState()
  s.initialized = true
  s.remoteUrl = 'git@github.com:bjr/demo.git'
  s.HEAD = 'bjr'

  const oldBase = mk(1, '0ldba5e', '旧基底：初始提交', [], ['index.html'])
  const m1 = mk(2, 'm1a2b3c', '本地：新增配置', ['0ldba5e'], ['index.html', 'config.json'])
  const m2 = mk(3, 'm2d4e5f', '本地：完善配置', ['m1a2b3c'], ['index.html', 'config.json'])
  // 被改写的新远程历史，基底不同（force-merge 后）
  const newBase = mk(4, 'n3wba5e', '远程：force-merge 重建历史', [], ['index.html', 'core.js'])
  const n1 = mk(5, 'n1a2b3c', '远程：新增模块 A', ['n3wba5e'], ['index.html', 'core.js', 'moduleA.js'])
  const n2 = mk(6, 'n2d4e5f', '远程：新增模块 B', ['n1a2b3c'], ['index.html', 'core.js', 'moduleA.js', 'moduleB.js'])

  s.commits = [oldBase, m1, m2, newBase, n1, n2]
  s.refs = { bjr: m2.hash }
  s.remote = { commits: [{ ...newBase }, { ...n1 }, { ...n2 }], refs: { bjr: n2.hash } }
  s.remoteTracking = { 'origin/bjr': n2.hash }
  s.upstream = { bjr: 'origin/bjr' }
  s.seqCounter = 6
  return s
}
