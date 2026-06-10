import type {
  AnimationHint,
  Commit,
  CommandResult,
  FileEntry,
  GitState,
  OutputLine,
} from './types'
import {
  ancestors,
  clone,
  commitByHash,
  currentBranch,
  genHash,
  headHash,
  isAncestor,
  line,
  refsAtCommit,
  resolveRef,
} from './helpers'
import { parse, ParsedCommand, tokenize } from './parser'

const DEFAULT_AUTHOR = '彭若涵'

export function createInitialState(): GitState {
  return {
    initialized: false,
    workingDir: [],
    index: [],
    commits: [],
    refs: {},
    HEAD: 'main',
    detached: false,
    remoteUrl: null,
    remote: { commits: [], refs: {} },
    remoteTracking: {},
    upstream: {},
    seqCounter: 0,
  }
}

const ok = (state: GitState, output: OutputLine[], anim: AnimationHint = { type: 'none' }): CommandResult => ({
  state,
  output,
  error: false,
  anim,
})

const fail = (state: GitState, msg: string | OutputLine[]): CommandResult => ({
  state,
  output: Array.isArray(msg) ? msg : [line(msg, 'error')],
  error: true,
  anim: { type: 'none' },
})

/** 主入口：对当前 state 执行一行输入，返回新 state + 输出 + 动画意图 */
export function execute(prev: GitState, input: string): CommandResult {
  const trimmed = input.trim()
  if (!trimmed) return ok(prev, [])
  const cmd = parse(trimmed)
  const state = clone(prev)

  switch (cmd.program) {
    case 'git':
      return runGit(state, cmd, trimmed)
    case 'touch':
      return runTouch(state, cmd)
    case 'edit':
    case 'vim':
    case 'nano':
      return runEdit(state, cmd)
    case 'echo':
      return runEcho(state, cmd, trimmed)
    case 'ls':
      return runLs(state)
    case 'help':
      return ok(prev, helpText())
    default:
      return fail(prev, `${cmd.program}: command not found（本模拟器仅支持 git 及少量文件命令，输入 help 查看）`)
  }
}

// ──────────────────────────── 文件类命令 ────────────────────────────

function runTouch(state: GitState, cmd: ParsedCommand): CommandResult {
  const names = cmd.positionals
  if (!names.length) return fail(state, 'touch: 缺少文件名')
  for (const name of names) {
    if (inTree(state, name) || state.workingDir.some((f) => f.name === name) || state.index.some((f) => f.name === name)) {
      continue
    }
    state.workingDir.push({ name, state: 'untracked' })
  }
  return ok(state, [line(`创建文件：${names.join(', ')}`, 'muted')], { type: 'stage', files: names })
}

function runEdit(state: GitState, cmd: ParsedCommand): CommandResult {
  const names = cmd.positionals
  if (!names.length) return fail(state, '用法：edit <file>（模拟修改文件内容）')
  for (const name of names) markModified(state, name)
  return ok(state, [line(`修改文件：${names.join(', ')}`, 'muted')], { type: 'stage', files: names })
}

function runEcho(state: GitState, cmd: ParsedCommand, raw: string): CommandResult {
  // 支持 echo "..." > file / >> file 视作修改
  const redir = raw.match(/>>?\s*([\w./-]+)\s*$/)
  if (redir) {
    markModified(state, redir[1])
    return ok(state, [line(`写入文件：${redir[1]}`, 'muted')], { type: 'stage', files: [redir[1]] })
  }
  const text = tokenize(raw).slice(1).join(' ')
  return ok(state, [line(text)])
}

function runLs(state: GitState): CommandResult {
  const files = new Set<string>(treeOf(state, headHash(state)))
  state.workingDir.forEach((f) => f.state !== 'deleted' && files.add(f.name))
  state.index.forEach((f) => f.state !== 'deleted' && files.add(f.name))
  const list = [...files].sort()
  return ok(state, list.length ? [line(list.join('   '))] : [line('（空目录）', 'muted')])
}

function markModified(state: GitState, name: string) {
  const tracked = inTree(state, name)
  const existing = state.workingDir.find((f) => f.name === name)
  if (existing) {
    existing.state = tracked ? 'modified' : 'untracked'
  } else if (!state.index.some((f) => f.name === name)) {
    state.workingDir.push({ name, state: tracked ? 'modified' : 'untracked' })
  }
}

// ──────────────────────────── git 分发 ────────────────────────────

function runGit(state: GitState, cmd: ParsedCommand, raw: string): CommandResult {
  const sub = cmd.positionals[0] ?? (cmd.args[0]?.startsWith('-') ? cmd.args[0] : '')
  // 把子命令名从 positionals 中剥离，使各 handler 看到的 positionals 只剩真正的参数
  if (cmd.positionals[0] === sub) cmd.positionals = cmd.positionals.slice(1)
  // 多数子命令在未 init 时不可用
  const needsRepo = !['init', 'clone', 'config', 'version', '--version', 'help'].includes(sub)
  if (needsRepo && !state.initialized) {
    return fail(state, 'fatal: not a git repository（先运行 git init 或 git clone）')
  }

  switch (sub) {
    case 'init':
      return gitInit(state)
    case 'config':
      return gitConfig(state, cmd)
    case 'version':
    case '--version':
      return ok(state, [line('git version 2.43.0 (模拟器)', 'muted')])
    case 'status':
      return gitStatus(state)
    case 'add':
      return gitAdd(state, cmd)
    case 'restore':
      return gitRestore(state, cmd)
    case 'rm':
      return gitRm(state, cmd)
    case 'commit':
      return gitCommit(state, cmd, raw)
    case 'reset':
      return gitReset(state, cmd)
    case 'log':
      return gitLog(state, cmd)
    case 'show':
      return gitShow(state, cmd)
    case 'diff':
      return gitDiff(state, cmd)
    case 'branch':
      return gitBranch(state, cmd)
    case 'checkout':
      return gitCheckout(state, cmd)
    case 'switch':
      return gitSwitch(state, cmd)
    case 'merge':
      return gitMerge(state, cmd)
    case 'rebase':
      return gitRebase(state, cmd)
    case 'cherry-pick':
      return gitCherryPick(state, cmd)
    case 'remote':
      return gitRemote(state, cmd)
    case 'clone':
      return gitClone(state, cmd)
    case 'push':
      return gitPush(state, cmd)
    case 'fetch':
      return gitFetch(state, cmd)
    case 'pull':
      return gitPull(state, cmd)
    case 'reflog':
      return gitReflog(state)
    case 'revert':
      return gitRevert(state, cmd)
    default:
      return fail(state, `git: '${sub}' 不是本模拟器支持的命令（输入 help 查看支持列表）`)
  }
}

// ──────────────────────────── 各子命令实现 ────────────────────────────

function gitInit(state: GitState): CommandResult {
  if (state.initialized) return ok(state, [line('已是一个 git 仓库。', 'muted')])
  state.initialized = true
  state.HEAD = 'main'
  state.detached = false
  return ok(state, [line('Initialized empty Git repository（已初始化空仓库，默认分支 main）', 'success')])
}

function gitConfig(state: GitState, cmd: ParsedCommand): CommandResult {
  if (cmd.args.includes('--list')) {
    return ok(state, [
      line('user.name=彭若涵'),
      line('user.email=runzhuozhai2026@gmail.com'),
      line('init.defaultbranch=main'),
      line('color.ui=auto'),
    ])
  }
  return ok(state, [line('已写入配置。', 'muted')])
}

function gitStatus(state: GitState): CommandResult {
  const out: OutputLine[] = []
  const branch = currentBranch(state)
  out.push(line(branch ? `On branch ${branch}` : `HEAD detached`, 'default'))

  // 与上游的领先/落后
  if (branch && state.upstream[branch]) {
    const up = state.upstream[branch]
    const { ahead, behind } = aheadBehind(state, state.refs[branch] ?? null, state.remoteTracking[up] ?? null)
    if (ahead || behind) {
      out.push(
        line(
          `Your branch is ${ahead ? `ahead of '${up}' by ${ahead} commit(s)` : ''}${ahead && behind ? ', and ' : ''}${behind ? `behind by ${behind} commit(s)` : ''}.`,
          'warning',
        ),
      )
    } else {
      out.push(line(`Your branch is up to date with '${up}'.`, 'muted'))
    }
  }

  const staged = state.index
  const unstaged = state.workingDir.filter((f) => f.state === 'modified' || f.state === 'deleted')
  const untracked = state.workingDir.filter((f) => f.state === 'untracked')

  if (staged.length) {
    out.push(line('Changes to be committed:', 'repo'))
    staged.forEach((f) => out.push(line(`        ${stateLabel(f)}:   ${f.name}`, 'stage')))
  }
  if (unstaged.length) {
    out.push(line('Changes not staged for commit:', 'warning'))
    unstaged.forEach((f) => out.push(line(`        ${stateLabel(f)}:   ${f.name}`, 'work')))
  }
  if (untracked.length) {
    out.push(line('Untracked files:', 'warning'))
    untracked.forEach((f) => out.push(line(`        ${f.name}`, 'work')))
  }
  if (!staged.length && !unstaged.length && !untracked.length) {
    out.push(line('nothing to commit, working tree clean', 'success'))
  }
  return ok(state, out)
}

function stateLabel(f: FileEntry): string {
  switch (f.state) {
    case 'untracked':
      return 'new file'
    case 'modified':
      return 'modified'
    case 'staged':
      return 'staged'
    case 'deleted':
      return 'deleted'
  }
}

function gitAdd(state: GitState, cmd: ParsedCommand): CommandResult {
  const all = cmd.positionals.includes('.') || cmd.flags['A'] || cmd.flags['all']
  const patch = cmd.flags['p'] || cmd.flags['patch']
  const targets = all ? state.workingDir.map((f) => f.name) : cmd.positionals
  if (!targets.length) return fail(state, 'Nothing specified, nothing added.（指定文件或用 git add .）')

  const moved: string[] = []
  for (const name of targets) {
    const idx = state.workingDir.findIndex((f) => f.name === name)
    if (idx === -1) {
      if (!inTree(state, name)) return fail(state, `fatal: pathspec '${name}' did not match any files`)
      continue
    }
    const f = state.workingDir[idx]
    state.workingDir.splice(idx, 1)
    const existing = state.index.find((i) => i.name === name)
    if (existing) existing.state = f.state === 'deleted' ? 'deleted' : 'staged'
    else state.index.push({ name, state: f.state === 'deleted' ? 'deleted' : 'staged' })
    moved.push(name)
  }
  const note = patch ? '（-p 交互式分块暂存，这里简化为整文件）' : ''
  return ok(
    state,
    moved.length ? [line(`已暂存：${moved.join(', ')} ${note}`, 'stage')] : [line('没有需要暂存的改动。', 'muted')],
    { type: 'stage', files: moved },
  )
}

function gitRestore(state: GitState, cmd: ParsedCommand): CommandResult {
  const staged = cmd.flags['staged'] || cmd.flags['S']
  const names = cmd.positionals
  if (!names.length) return fail(state, '用法：git restore [--staged] <file>')

  if (staged) {
    const moved: string[] = []
    for (const name of names) {
      const idx = state.index.findIndex((f) => f.name === name)
      if (idx === -1) continue
      const f = state.index[idx]
      state.index.splice(idx, 1)
      const tracked = inTree(state, name)
      const existing = state.workingDir.find((w) => w.name === name)
      const newState = f.state === 'deleted' ? 'deleted' : tracked ? 'modified' : 'untracked'
      if (existing) existing.state = newState
      else state.workingDir.push({ name, state: newState })
      moved.push(name)
    }
    return ok(state, [line(`已取消暂存：${moved.join(', ')}`, 'work')], { type: 'unstage', files: moved })
  }

  // 丢弃工作区改动
  const removed: string[] = []
  for (const name of names) {
    const idx = state.workingDir.findIndex((f) => f.name === name)
    if (idx !== -1) {
      state.workingDir.splice(idx, 1)
      removed.push(name)
    }
  }
  return ok(state, [line(`已丢弃工作区改动：${removed.join(', ')}`, 'work')], { type: 'restore', files: removed })
}

function gitRm(state: GitState, cmd: ParsedCommand): CommandResult {
  const cached = cmd.flags['cached']
  const names = cmd.positionals
  if (!names.length) return fail(state, '用法：git rm --cached <file>')
  if (!cached) return fail(state, '本模拟器仅演示 git rm --cached（取消跟踪、保留本地文件）。')

  const untracked: string[] = []
  for (const name of names) {
    // 从暂存区移除
    const ii = state.index.findIndex((f) => f.name === name)
    if (ii !== -1) state.index.splice(ii, 1)
    // 工作区变为 untracked
    const existing = state.workingDir.find((w) => w.name === name)
    if (existing) existing.state = 'untracked'
    else state.workingDir.push({ name, state: 'untracked' })
    untracked.push(name)
  }
  return ok(state, untracked.map((n) => line(`rm '${n}'（取消跟踪，保留本地文件）`, 'stage')), {
    type: 'unstage',
    files: untracked,
  })
}

function gitCommit(state: GitState, cmd: ParsedCommand, raw: string): CommandResult {
  const amend = cmd.flags['amend']
  const am = cmd.flags['a'] && cmd.flags['m'] // -am
  // 取 -m / --message 的值
  let message = extractMessage(raw)

  if (am) {
    // 把已跟踪的工作区改动一并暂存
    for (const f of [...state.workingDir]) {
      if (f.state === 'modified' || f.state === 'deleted') {
        const idx = state.workingDir.indexOf(f)
        state.workingDir.splice(idx, 1)
        state.index.push({ name: f.name, state: f.state === 'deleted' ? 'deleted' : 'staged' })
      }
    }
  }

  if (amend) {
    const head = commitByHash(state, headHash(state))
    if (!head) return fail(state, 'fatal: 没有可修改的提交。')
    if (message) head.message = message
    // 把暂存内容并入顶节点的树
    applyIndexToTree(state, head)
    state.index = []
    return ok(state, [line(`[${currentBranch(state)} ${head.hash}] ${head.message}（已修改顶节点）`, 'repo')], {
      type: 'commit',
      hash: head.hash,
    })
  }

  if (!state.index.length) {
    return fail(state, [
      line('On branch ' + (currentBranch(state) ?? 'HEAD')),
      line('nothing to commit (暂存区为空，先 git add)', 'warning'),
    ])
  }
  if (!message) message = '更新'

  const branch = currentBranch(state)
  if (!branch) return fail(state, 'fatal: detached HEAD，请先切回分支。')

  const parentHash = state.refs[branch] ?? null
  const parentTree = treeOf(state, parentHash)
  const newTree = applyIndex(parentTree, state.index)

  const seq = ++state.seqCounter
  const commit: Commit = {
    hash: genHash(seq, message),
    message,
    author: DEFAULT_AUTHOR,
    parents: parentHash ? [parentHash] : [],
    lane: branch,
    tree: newTree,
    seq,
  }
  state.commits.push(commit)
  state.refs[branch] = commit.hash
  state.index = []

  const fileCount = state.commits.length === 1 ? newTree.length : countChanges(parentTree, newTree)
  return ok(
    state,
    [
      line(`[${branch} ${commit.hash}] ${message}`, 'repo'),
      line(` ${fileCount} file(s) changed`, 'muted'),
    ],
    { type: 'commit', hash: commit.hash },
  )
}

function gitReset(state: GitState, cmd: ParsedCommand): CommandResult {
  const mode = cmd.flags['hard'] ? 'hard' : cmd.flags['soft'] ? 'soft' : 'mixed'
  const target = cmd.positionals[0] ?? 'HEAD'
  const hash = resolveRef(state, target)
  if (!hash) return fail(state, `fatal: ambiguous argument '${target}': 无法解析。`)

  const branch = currentBranch(state)
  if (!branch) return fail(state, 'fatal: detached HEAD 下不便 reset，请先切回分支。')

  const oldHash = state.refs[branch]
  // 找出被回退掉的提交里涉及的文件（用于动画/工作区还原）
  state.refs[branch] = hash

  if (mode === 'soft') {
    // 保留暂存与工作区
  } else if (mode === 'mixed') {
    // 暂存区清空，改动回到工作区
    for (const f of state.index) {
      if (!state.workingDir.some((w) => w.name === f.name)) {
        state.workingDir.push({ name: f.name, state: f.state === 'deleted' ? 'deleted' : inTree(state, f.name) ? 'modified' : 'untracked' })
      }
    }
    state.index = []
  } else {
    // hard：暂存区 + 工作区一并丢弃
    state.index = []
    state.workingDir = []
  }

  const modeLabel = { hard: '--hard', soft: '--soft', mixed: '--mixed' }[mode]
  return ok(
    state,
    [line(`HEAD is now at ${hash}  ${commitByHash(state, hash)?.message ?? ''}  (${modeLabel})`, 'repo')],
    { type: 'reset', hash, branch },
  )
}

function gitRevert(state: GitState, cmd: ParsedCommand): CommandResult {
  const target = cmd.positionals[0]
  const hash = resolveRef(state, target)
  const bad = commitByHash(state, hash)
  if (!bad) return fail(state, `fatal: 无法解析提交 '${target}'`)
  const branch = currentBranch(state)
  if (!branch) return fail(state, 'fatal: detached HEAD 下无法 revert。')
  const parentHash = state.refs[branch]
  const seq = ++state.seqCounter
  const commit: Commit = {
    hash: genHash(seq, 'revert' + bad.hash),
    message: `Revert "${bad.message}"`,
    author: DEFAULT_AUTHOR,
    parents: parentHash ? [parentHash] : [],
    lane: branch,
    tree: treeOf(state, parentHash),
    seq,
  }
  state.commits.push(commit)
  state.refs[branch] = commit.hash
  return ok(state, [line(`[${branch} ${commit.hash}] ${commit.message}`, 'repo')], { type: 'commit', hash: commit.hash })
}

function gitLog(state: GitState, cmd: ParsedCommand): CommandResult {
  const oneline = cmd.flags['oneline']
  const all = cmd.flags['all']
  let roots: string[] = []
  if (all) roots = Object.values(state.refs).concat(Object.values(state.remoteTracking))
  else {
    const h = headHash(state)
    if (h) roots = [h]
  }
  const seen = new Set<string>()
  for (const r of roots) ancestors(state.commits, r).forEach((h) => seen.add(h))
  const list = state.commits
    .filter((c) => seen.has(c.hash))
    .sort((a, b) => b.seq - a.seq)

  if (!list.length) return ok(state, [line('（暂无提交）', 'muted')])

  const out: OutputLine[] = []
  const headH = headHash(state)
  for (const c of list) {
    const labels = refsAtCommit(state, c.hash)
    const decoration =
      labels.length || c.hash === headH
        ? ` (${[c.hash === headH ? 'HEAD' + (currentBranch(state) ? ' -> ' + currentBranch(state) : '') : null, ...labels.filter((l) => l !== currentBranch(state))]
            .filter(Boolean)
            .join(', ')})`
        : ''
    if (oneline) {
      out.push(line(`${c.hash}${decoration} ${c.message}`, 'repo'))
    } else {
      out.push(line(`commit ${c.hash}${decoration}`, 'accent'))
      out.push(line(`Author: ${c.author}`, 'muted'))
      out.push(line(``))
      out.push(line(`    ${c.message}`))
      out.push(line(``))
    }
  }
  return ok(state, out)
}

function gitShow(state: GitState, cmd: ParsedCommand): CommandResult {
  const hash = resolveRef(state, cmd.positionals[0] ?? 'HEAD')
  const c = commitByHash(state, hash)
  if (!c) return fail(state, '无法解析提交。')
  return ok(state, [
    line(`commit ${c.hash}`, 'accent'),
    line(`Author: ${c.author}`, 'muted'),
    line(``),
    line(`    ${c.message}`),
    line(``),
    line(`文件快照：${c.tree.join(', ') || '（空）'}`, 'muted'),
  ])
}

function gitDiff(state: GitState, cmd: ParsedCommand): CommandResult {
  const stagedFlag = cmd.flags['staged'] || cmd.flags['cached']
  if (stagedFlag) {
    if (!state.index.length) return ok(state, [line('（暂存区与仓库一致）', 'muted')])
    return ok(state, state.index.map((f) => line(`+ ${f.name}（已暂存，待提交）`, 'stage')))
  }
  const changes = state.workingDir.filter((f) => f.state !== 'untracked')
  if (!changes.length) return ok(state, [line('（工作区与暂存区一致）', 'muted')])
  return ok(state, changes.map((f) => line(`M ${f.name}（工作区改动）`, 'work')))
}

function gitBranch(state: GitState, cmd: ParsedCommand): CommandResult {
  const del = cmd.flags['d'] || cmd.flags['D']
  const vv = cmd.flags['v'] // -vv -> v:true (重复短旗标折叠)
  const remoteList = cmd.flags['r']
  const allList = cmd.flags['a']

  if (del) {
    const name = cmd.positionals[0]
    if (!name) return fail(state, '用法：git branch -d <name>')
    if (name === currentBranch(state)) return fail(state, `error: 无法删除当前所在分支 '${name}'`)
    if (!(name in state.refs)) return fail(state, `error: branch '${name}' not found.`)
    delete state.refs[name]
    delete state.upstream[name]
    return ok(state, [line(`Deleted branch ${name}`, 'muted')], { type: 'branch', branch: name })
  }

  if (cmd.positionals.length) {
    // 创建分支
    const name = cmd.positionals[0]
    const start = cmd.positionals[1] ? resolveRef(state, cmd.positionals[1]) : headHash(state)
    if (name in state.refs) return fail(state, `fatal: a branch named '${name}' already exists`)
    if (!start) return fail(state, 'fatal: 当前没有提交，无法创建分支。')
    state.refs[name] = start
    return ok(state, [line(`已创建分支 ${name}`, 'repo')], { type: 'branch', branch: name })
  }

  // 列出分支
  const out: OutputLine[] = []
  const cur = currentBranch(state)
  const names = Object.keys(state.refs)
  if (allList || !remoteList) {
    for (const n of names) {
      const head = state.refs[n]
      let extra = ''
      if (vv) {
        const c = commitByHash(state, head)
        const up = state.upstream[n]
        const track = up ? trackingSuffix(state, n, up) : ''
        extra = `  ${head}${track} ${c?.message ?? ''}`
      }
      out.push(line(`${n === cur ? '* ' : '  '}${n}${extra}`, n === cur ? 'repo' : 'default'))
    }
  }
  if (remoteList || allList) {
    for (const r of Object.keys(state.remoteTracking)) {
      out.push(line(`  remotes/${r}`, 'remote'))
    }
  }
  return ok(state, out.length ? out : [line('（暂无分支，先提交一次）', 'muted')])
}

function trackingSuffix(state: GitState, branch: string, up: string): string {
  const { ahead, behind } = aheadBehind(state, state.refs[branch] ?? null, state.remoteTracking[up] ?? null)
  if (!ahead && !behind) return ` [${up}]`
  const parts = [ahead ? `ahead ${ahead}` : '', behind ? `behind ${behind}` : ''].filter(Boolean)
  return ` [${up}: ${parts.join(', ')}]`
}

function gitCheckout(state: GitState, cmd: ParsedCommand): CommandResult {
  if (cmd.flags['b']) {
    const name = cmd.positionals[0]
    const start = cmd.positionals[1] ? resolveRef(state, cmd.positionals[1]) : headHash(state)
    if (!name) return fail(state, '用法：git checkout -b <new> [<start>]')
    if (name in state.refs) return fail(state, `fatal: a branch named '${name}' already exists`)
    if (start) state.refs[name] = start
    else state.refs[name] = headHash(state) ?? '' // 允许无提交时占位
    state.HEAD = name
    state.detached = false
    return ok(state, [line(`Switched to a new branch '${name}'`, 'repo')], { type: 'checkout', branch: name })
  }
  return switchTo(state, cmd.positionals[0])
}

function gitSwitch(state: GitState, cmd: ParsedCommand): CommandResult {
  if (cmd.flags['c'] || cmd.flags['C']) {
    const name = cmd.positionals[0]
    const start = cmd.positionals[1] ? resolveRef(state, cmd.positionals[1]) : headHash(state)
    if (!name) return fail(state, '用法：git switch -c <new> [<start>]')
    if (name in state.refs) return fail(state, `fatal: a branch named '${name}' already exists`)
    state.refs[name] = start ?? headHash(state) ?? ''
    // 若基于远程跟踪分支创建，自动建立上游
    const startArg = cmd.positionals[1]
    if (startArg && startArg in state.remoteTracking) state.upstream[name] = startArg
    state.HEAD = name
    state.detached = false
    return ok(state, [line(`Switched to a new branch '${name}'`, 'repo')], { type: 'checkout', branch: name })
  }
  return switchTo(state, cmd.positionals[0])
}

function switchTo(state: GitState, name: string): CommandResult {
  if (!name) return fail(state, '用法：git switch <branch>')
  if (name in state.refs) {
    state.HEAD = name
    state.detached = false
    return ok(state, [line(`Switched to branch '${name}'`, 'repo')], { type: 'checkout', branch: name })
  }
  // 基于远程跟踪分支自动创建本地分支
  if (name in state.remoteTracking) {
    state.refs[name] = state.remoteTracking[name]
    state.upstream[name] = name // 简化
    state.HEAD = name
    state.detached = false
    return ok(state, [line(`Switched to a new branch '${name}'（跟踪 ${name}）`, 'repo')], { type: 'checkout', branch: name })
  }
  const hash = resolveRef(state, name)
  if (hash) {
    state.HEAD = hash
    state.detached = true
    return ok(state, [line(`Note: switching to '${name}' (detached HEAD)`, 'warning')], { type: 'checkout', branch: name })
  }
  return fail(state, `fatal: invalid reference: ${name}`)
}

function gitMerge(state: GitState, cmd: ParsedCommand): CommandResult {
  const other = cmd.positionals[0]
  const otherHash = resolveRef(state, other)
  if (!otherHash) return fail(state, `merge: ${other} - 无法解析。`)
  const branch = currentBranch(state)
  if (!branch) return fail(state, 'fatal: detached HEAD 下无法 merge。')
  const cur = state.refs[branch]

  if (cur && isAncestor(state.commits, otherHash, cur)) {
    return ok(state, [line('Already up to date.', 'muted')])
  }
  if (!cur || isAncestor(state.commits, cur, otherHash)) {
    // fast-forward
    state.refs[branch] = otherHash
    return ok(state, [line(`Fast-forward 到 ${otherHash}`, 'repo')], { type: 'merge', hash: otherHash, branch })
  }
  // 真正的合并提交
  const seq = ++state.seqCounter
  const tree = mergeTrees(treeOf(state, cur), treeOf(state, otherHash))
  const commit: Commit = {
    hash: genHash(seq, 'merge'),
    message: `Merge branch '${other}' into ${branch}`,
    author: DEFAULT_AUTHOR,
    parents: [cur, otherHash],
    lane: branch,
    tree,
    seq,
  }
  state.commits.push(commit)
  state.refs[branch] = commit.hash
  return ok(state, [line(`Merge made by the 'ort' strategy. [${commit.hash}]`, 'repo')], {
    type: 'merge',
    hash: commit.hash,
    branch,
  })
}

function gitRebase(state: GitState, cmd: ParsedCommand): CommandResult {
  // 支持 git rebase <base> 与 git rebase --onto <newbase> <upstream> [<branch>]
  const branch = currentBranch(state)
  if (!branch) return fail(state, 'fatal: detached HEAD 下无法 rebase。')

  let newBase: string | null
  let upstream: string | null
  let moveBranch = branch

  if (cmd.flags['onto']) {
    const ontoVal = typeof cmd.flags['onto'] === 'string' ? (cmd.flags['onto'] as string) : cmd.positionals[0]
    // 处理 --onto a b c 形式（positionals = [a,b,c]）
    let pos = [...cmd.positionals]
    if (typeof cmd.flags['onto'] !== 'string') pos = pos // onto 值在 positionals[0]
    newBase = resolveRef(state, pos[0])
    upstream = resolveRef(state, pos[1])
    if (pos[2]) moveBranch = pos[2]
  } else {
    const base = cmd.positionals[0]
    newBase = resolveRef(state, base)
    upstream = newBase
  }

  if (!newBase) return fail(state, 'fatal: 无法解析 rebase 目标。')

  const branchHash = state.refs[moveBranch]
  if (!branchHash) return fail(state, `fatal: 分支 ${moveBranch} 不存在。`)

  // 要搬移的提交：(upstream, branch] —— 在 branch 祖先里、但不在 upstream 祖先里
  const upAnc = ancestors(state.commits, upstream)
  const toMove = state.commits
    .filter((c) => isAncestor(state.commits, c.hash, branchHash) && !upAnc.has(c.hash))
    .sort((a, b) => a.seq - b.seq)

  if (!toMove.length) {
    state.refs[moveBranch] = newBase
    return ok(state, [line('Current branch is up to date.', 'muted')], { type: 'reset', hash: newBase, branch: moveBranch })
  }

  let parent = newBase
  let lastHash = newBase
  for (const c of toMove) {
    const seq = ++state.seqCounter
    const nc: Commit = {
      hash: genHash(seq, 'rebase' + c.hash),
      message: c.message,
      author: c.author,
      parents: [parent],
      lane: moveBranch,
      // 重放到新基底之上：携带新基底的文件 + 本提交原有快照
      tree: mergeTrees(treeOf(state, parent), c.tree),
      seq,
    }
    state.commits.push(nc)
    parent = nc.hash
    lastHash = nc.hash
  }
  state.refs[moveBranch] = lastHash
  if (state.HEAD === moveBranch) state.detached = false
  return ok(
    state,
    [line(`Successfully rebased ${moveBranch}（${toMove.length} 个提交重放到 ${newBase} 之上）`, 'repo')],
    { type: 'reset', hash: lastHash, branch: moveBranch },
  )
}

function gitCherryPick(state: GitState, cmd: ParsedCommand): CommandResult {
  const branch = currentBranch(state)
  if (!branch) return fail(state, 'fatal: detached HEAD 下无法 cherry-pick。')
  const out: OutputLine[] = []
  let lastHash = ''
  for (const ref of cmd.positionals) {
    const src = commitByHash(state, resolveRef(state, ref))
    if (!src) return fail(state, `fatal: bad revision '${ref}'`)
    const parentHash = state.refs[branch]
    const seq = ++state.seqCounter
    const nc: Commit = {
      hash: genHash(seq, 'pick' + src.hash),
      message: src.message,
      author: src.author,
      parents: parentHash ? [parentHash] : [],
      lane: branch,
      tree: mergeTrees(treeOf(state, parentHash), src.tree),
      seq,
    }
    state.commits.push(nc)
    state.refs[branch] = nc.hash
    lastHash = nc.hash
    out.push(line(`[${branch} ${nc.hash}] ${nc.message}`, 'repo'))
  }
  return ok(state, out, { type: 'commit', hash: lastHash })
}

function gitRemote(state: GitState, cmd: ParsedCommand): CommandResult {
  if (cmd.positionals[0] === 'add') {
    const url = cmd.positionals[2] ?? cmd.positionals[1] ?? 'git@github.com:user/repo.git'
    state.remoteUrl = url
    return ok(state, [line(`已关联远程 origin → ${url}`, 'remote')])
  }
  if (cmd.flags['v'] || cmd.positionals[0] === undefined) {
    if (!state.remoteUrl) return ok(state, [line('（未关联远程，用 git remote add origin <url>）', 'muted')])
    return ok(state, [
      line(`origin\t${state.remoteUrl} (fetch)`, 'remote'),
      line(`origin\t${state.remoteUrl} (push)`, 'remote'),
    ])
  }
  return ok(state, [])
}

function gitClone(state: GitState, cmd: ParsedCommand): CommandResult {
  const url = cmd.positionals[0]
  if (!url) return fail(state, '用法：git clone <url>')
  // 造一个带 2 个提交的远程，并检出到本地
  const fresh = createInitialState()
  fresh.initialized = true
  fresh.remoteUrl = url
  let parent: string | null = null
  for (const [i, msg] of ['初始化项目', '添加 README'].entries()) {
    const seq = ++fresh.seqCounter
    const c: Commit = {
      hash: genHash(seq, msg),
      message: msg,
      author: DEFAULT_AUTHOR,
      parents: parent ? [parent] : [],
      lane: 'main',
      tree: i === 0 ? ['index.html'] : ['index.html', 'README.md'],
      seq,
    }
    fresh.commits.push(c)
    fresh.remote.commits.push(clone(c))
    parent = c.hash
  }
  fresh.refs['main'] = parent!
  fresh.remote.refs['main'] = parent!
  fresh.remoteTracking['origin/main'] = parent!
  fresh.upstream['main'] = 'origin/main'
  fresh.HEAD = 'main'
  return ok(
    fresh,
    [line(`Cloning into '${repoName(url)}'...`, 'remote'), line('done.（已检出 main 分支）', 'success')],
    { type: 'fetch', branch: 'main' },
  )
}

function gitPush(state: GitState, cmd: ParsedCommand): CommandResult {
  if (!state.remoteUrl) return fail(state, 'fatal: 未关联远程。先 git remote add origin <url>')
  const force = cmd.flags['force'] || cmd.flags['f']
  const lease = cmd.flags['force-with-lease']
  const branch = currentBranch(state)
  if (!branch) return fail(state, 'fatal: detached HEAD 下无法 push。')
  const localHash = state.refs[branch]
  if (!localHash) return fail(state, 'nothing to push（当前分支没有提交）')

  const remoteRef = `origin/${branch}`
  const remoteHash = state.remote.refs[branch] ?? null

  // 非快进检测
  const nonFF = remoteHash && !isAncestor(state.commits, remoteHash, localHash)
  if (nonFF && !force && !lease) {
    return fail(state, [
      line(`! [rejected]        ${branch} -> ${branch} (non-fast-forward)`, 'error'),
      line('远程包含你本地没有的提交。先 git pull，或用 --force-with-lease 强推。', 'warning'),
    ])
  }

  // 把本地可达提交同步进远程
  const localAnc = ancestors(state.commits, localHash)
  for (const c of state.commits) {
    if (localAnc.has(c.hash) && !state.remote.commits.some((rc) => rc.hash === c.hash)) {
      state.remote.commits.push(clone(c))
    }
  }
  state.remote.refs[branch] = localHash
  state.remoteTracking[remoteRef] = localHash
  if (!state.upstream[branch]) state.upstream[branch] = remoteRef

  const setUpstream = cmd.flags['u'] || cmd.flags['set-upstream']
  const out: OutputLine[] = []
  if (force || lease) out.push(line(` + ${branch} -> ${branch} (forced update)`, 'warning'))
  out.push(line(`To ${state.remoteUrl}`, 'remote'))
  out.push(line(`   ${branch} -> ${branch}`, 'success'))
  if (setUpstream) out.push(line(`分支 '${branch}' 已设置为跟踪 '${remoteRef}'。`, 'muted'))
  return ok(state, out, { type: 'push', branch })
}

function gitFetch(state: GitState, cmd: ParsedCommand): CommandResult {
  if (!state.remoteUrl) return fail(state, 'fatal: 未关联远程。')
  // 把远程提交并入本地对象库（但不动本地分支），更新 remoteTracking
  let added = 0
  for (const c of state.remote.commits) {
    if (!state.commits.some((lc) => lc.hash === c.hash)) {
      state.commits.push(clone(c))
      added++
    }
  }
  for (const [b, h] of Object.entries(state.remote.refs)) {
    state.remoteTracking[`origin/${b}`] = h
  }
  return ok(
    state,
    added
      ? [line(`From ${state.remoteUrl}`, 'remote'), line(`   拉取了 ${added} 个新提交到 origin/*（未合并）`, 'success')]
      : [line('Already up to date.', 'muted')],
    { type: 'fetch' },
  )
}

function gitPull(state: GitState, cmd: ParsedCommand): CommandResult {
  if (!state.remoteUrl) return fail(state, 'fatal: 未关联远程。')
  const branch = currentBranch(state)
  if (!branch) return fail(state, 'fatal: detached HEAD 下无法 pull。')
  const rebase = cmd.flags['rebase'] || cmd.flags['r']

  // 先 fetch
  const fetched = gitFetch(state, cmd)
  const remoteRef = `origin/${branch}`
  const remoteHash = state.remoteTracking[remoteRef] ?? state.remote.refs[branch] ?? null
  if (!remoteHash) return ok(state, [...fetched.output, line('远程没有该分支。', 'muted')])

  const localHash = state.refs[branch] ?? null
  const out: OutputLine[] = [...fetched.output]

  if (localHash && isAncestor(state.commits, remoteHash, localHash)) {
    return ok(state, [...out, line('Already up to date.', 'muted')])
  }
  if (!localHash || isAncestor(state.commits, localHash, remoteHash)) {
    state.refs[branch] = remoteHash
    return ok(state, [...out, line(`Fast-forward → ${remoteHash}`, 'repo')], { type: 'pull', branch, hash: remoteHash })
  }

  // 历史分叉
  if (rebase) {
    const r = gitRebase(state, { ...parse(`git rebase ${remoteRef}`), positionals: [remoteRef] } as ParsedCommand)
    return ok(state, [...out, line('已用 rebase 方式把本地提交重放到远程之后。', 'repo'), ...r.output], {
      type: 'pull',
      branch,
    })
  }
  // merge
  const m = gitMerge(state, { ...parse(`git merge ${remoteRef}`), positionals: [remoteRef] } as ParsedCommand)
  return ok(state, [...out, line('已用 merge 方式生成合并提交，保留两边历史。', 'repo'), ...m.output], {
    type: 'pull',
    branch,
    hash: m.anim.hash,
  })
}

function gitReflog(state: GitState): CommandResult {
  const list = [...state.commits].sort((a, b) => b.seq - a.seq).slice(0, 8)
  return ok(
    state,
    list.length
      ? list.map((c, i) => line(`${c.hash} HEAD@{${i}}: ${i === 0 ? 'commit' : 'commit'}: ${c.message}`, 'muted'))
      : [line('（暂无历史）', 'muted')],
  )
}

// ──────────────────────────── 工具函数 ────────────────────────────

function treeOf(state: GitState, hash: string | null): string[] {
  const c = commitByHash(state, hash)
  return c ? [...c.tree] : []
}

function inTree(state: GitState, name: string): boolean {
  return treeOf(state, headHash(state)).includes(name)
}

function applyIndex(parentTree: string[], index: FileEntry[]): string[] {
  const set = new Set(parentTree)
  for (const f of index) {
    if (f.state === 'deleted') set.delete(f.name)
    else set.add(f.name)
  }
  return [...set]
}

function applyIndexToTree(state: GitState, commit: Commit) {
  commit.tree = applyIndex(commit.tree, state.index)
}

function mergeTrees(a: string[], b: string[]): string[] {
  return [...new Set([...a, ...b])]
}

function countChanges(a: string[], b: string[]): number {
  const setA = new Set(a)
  const setB = new Set(b)
  let n = 0
  for (const x of setB) if (!setA.has(x)) n++
  for (const x of setA) if (!setB.has(x)) n++
  return Math.max(n, 1)
}

function aheadBehind(state: GitState, local: string | null, remote: string | null): { ahead: number; behind: number } {
  if (!local || !remote) return { ahead: 0, behind: 0 }
  const localAnc = ancestors(state.commits, local)
  const remoteAnc = ancestors(state.commits, remote)
  let ahead = 0
  let behind = 0
  localAnc.forEach((h) => !remoteAnc.has(h) && ahead++)
  remoteAnc.forEach((h) => !localAnc.has(h) && behind++)
  return { ahead, behind }
}

function extractMessage(raw: string): string {
  // 优先取引号内内容
  const q = raw.match(/-m\s+(["'])(.*?)\1/) || raw.match(/--message[=\s]+(["'])(.*?)\1/)
  if (q) return q[2]
  const bare = raw.match(/-m\s+([^\s-][^\s]*)/)
  if (bare) return bare[1]
  return ''
}

function repoName(url: string): string {
  const m = url.match(/\/([^/]+?)(\.git)?$/)
  return m ? m[1] : 'repo'
}

function helpText(): OutputLine[] {
  return [
    line('本模拟器支持的命令（足够覆盖教学演示）：', 'accent'),
    line('  文件： touch <f> · edit <f> · ls', 'muted'),
    line('  基础： git init · status · add · restore · rm --cached · commit · reset', 'muted'),
    line('  历史： git log [--oneline --graph --all] · show · diff · reflog · revert', 'muted'),
    line('  分支： git branch · checkout · switch · merge · rebase[ --onto] · cherry-pick', 'muted'),
    line('  远程： git remote · clone · push · fetch · pull[ --rebase]', 'muted'),
  ]
}
