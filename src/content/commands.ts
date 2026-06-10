export type ZoneMark = 'r' | 'w' | '-' // 读 / 写 / 不涉及
export type CmdGroup = 'single' | 'multi' | 'remote' | 'query'

export interface CommandDef {
  id: string
  /** 展示用命令（可含占位符） */
  cmd: string
  /** 点「插入终端」时填入的文本 */
  insert: string
  /** 点「在演示中运行」时执行的具体命令；无则不可一键运行 */
  run?: string
  group: CmdGroup
  summary: string
  zones: { work: ZoneMark; stage: ZoneMark; repo: ZoneMark; graph: string }
  example?: string
}

export const GROUP_LABEL: Record<CmdGroup, string> = {
  single: '单分支',
  multi: '多分支',
  remote: '远程协作',
  query: '查询指令',
}

export const COMMANDS: CommandDef[] = [
  // ───────── 单分支：工作区 / 暂存区 / 本地仓库 ─────────
  {
    id: 'add',
    cmd: 'git add <file>',
    insert: 'git add ',
    run: 'git add app.js',
    group: 'single',
    summary: '把更改放入暂存区（add 只影响暂存区，不改 graph）',
    zones: { work: 'r', stage: 'w', repo: '-', graph: '不变' },
    example: 'git add .   # 暂存全部改动',
  },
  {
    id: 'add-p',
    cmd: 'git add -p',
    insert: 'git add -p ',
    group: 'single',
    summary: '交互式分块暂存：只挑选文件里的部分改动',
    zones: { work: 'r', stage: 'w', repo: '-', graph: '不变' },
  },
  {
    id: 'restore',
    cmd: 'git restore <file>',
    insert: 'git restore ',
    run: 'git restore app.js',
    group: 'single',
    summary: '用仓库/暂存内容覆盖工作区，丢弃改动',
    zones: { work: 'w', stage: '-', repo: 'r', graph: '不变' },
  },
  {
    id: 'restore-staged',
    cmd: 'git restore --staged <file>',
    insert: 'git restore --staged ',
    run: 'git restore --staged app.js',
    group: 'single',
    summary: '取消暂存（撤回 add），改动退回工作区',
    zones: { work: '-', stage: 'w', repo: '-', graph: '不变' },
  },
  {
    id: 'rm-cached',
    cmd: 'git rm --cached <file>',
    insert: 'git rm --cached ',
    run: 'git rm --cached app.js',
    group: 'single',
    summary: '取消跟踪（untrack），保留本地文件',
    zones: { work: '-', stage: 'w', repo: '-', graph: '不变' },
  },
  {
    id: 'commit',
    cmd: 'git commit -m "msg"',
    insert: 'git commit -m ""',
    run: 'git commit -m "实现登录"',
    group: 'single',
    summary: '暂存区 → 仓库，在 graph 上打一个节点',
    zones: { work: '-', stage: 'r', repo: 'w', graph: '+1 节点 (hash/message/author/time)' },
  },
  {
    id: 'commit-amend',
    cmd: 'git commit --amend',
    insert: 'git commit --amend',
    group: 'single',
    summary: '修改最近一次 commit（改写顶节点）',
    zones: { work: '-', stage: 'r', repo: 'w', graph: '改写顶节点' },
  },
  {
    id: 'reset-soft',
    cmd: 'git reset --soft <ref>',
    insert: 'git reset --soft ',
    run: 'git reset --soft HEAD~1',
    group: 'single',
    summary: '回退 commit，保留暂存与工作区',
    zones: { work: '-', stage: '-', repo: 'w', graph: '指针后移' },
  },
  {
    id: 'reset-mixed',
    cmd: 'git reset --mixed <ref>',
    insert: 'git reset ',
    run: 'git reset HEAD~1',
    group: 'single',
    summary: '默认模式：回退 commit、取消暂存，保留工作区',
    zones: { work: '-', stage: 'w', repo: 'w', graph: '指针后移' },
  },
  {
    id: 'reset-hard',
    cmd: 'git reset --hard <ref>',
    insert: 'git reset --hard ',
    run: 'git reset --hard HEAD~1',
    group: 'single',
    summary: '回退 commit，工作区与暂存全部丢弃（危险）',
    zones: { work: 'w', stage: 'w', repo: 'w', graph: '指针后移' },
  },

  // ───────── 多分支 ─────────
  {
    id: 'branch',
    cmd: 'git branch <name>',
    insert: 'git branch ',
    run: 'git branch feature',
    group: 'multi',
    summary: '基于当前提交创建分支（不切换）',
    zones: { work: '-', stage: '-', repo: 'r', graph: '新增分支指针' },
  },
  {
    id: 'switch-c',
    cmd: 'git switch -c <new> [old]',
    insert: 'git switch -c ',
    run: 'git switch -c feature',
    group: 'multi',
    summary: '创建并切换到新分支（= git checkout -b）',
    zones: { work: '-', stage: '-', repo: 'r', graph: '新分支 + HEAD 移动' },
  },
  {
    id: 'switch',
    cmd: 'git switch <branch>',
    insert: 'git switch ',
    run: 'git switch main',
    group: 'multi',
    summary: '切换分支（新写法，比 checkout 更安全）',
    zones: { work: '-', stage: '-', repo: 'r', graph: 'HEAD 移动' },
  },
  {
    id: 'merge',
    cmd: 'git merge <branch>',
    insert: 'git merge ',
    run: 'git merge feature',
    group: 'multi',
    summary: '把另一分支合并进当前分支（汇合）',
    zones: { work: '-', stage: '-', repo: 'w', graph: '合并节点 / 快进' },
  },
  {
    id: 'rebase',
    cmd: 'git rebase <base>',
    insert: 'git rebase ',
    run: 'git rebase main',
    group: 'multi',
    summary: '把当前分支提交移植到 base 之上（线性历史）',
    zones: { work: '-', stage: '-', repo: 'w', graph: '提交重放、历史拉直' },
  },
  {
    id: 'cherry-pick',
    cmd: 'git cherry-pick <commit>',
    insert: 'git cherry-pick ',
    group: 'multi',
    summary: '把某个提交单独摘到当前分支（精挑）',
    zones: { work: '-', stage: '-', repo: 'w', graph: '+1 节点（复制改动）' },
  },
  {
    id: 'branch-d',
    cmd: 'git branch -d <name>',
    insert: 'git branch -d ',
    run: 'git branch -d feature',
    group: 'multi',
    summary: '删除已合并分支（-D 强制删除）',
    zones: { work: '-', stage: '-', repo: '-', graph: '移除分支指针' },
  },

  // ───────── 远程协作 ─────────
  {
    id: 'clone',
    cmd: 'git clone <url>',
    insert: 'git clone ',
    run: 'git clone git@github.com:bjr/demo.git',
    group: 'remote',
    summary: '克隆远程仓库到本地',
    zones: { work: 'w', stage: '-', repo: 'w', graph: '检出远程历史' },
  },
  {
    id: 'remote-add',
    cmd: 'git remote add origin <url>',
    insert: 'git remote add origin ',
    run: 'git remote add origin git@github.com:bjr/demo.git',
    group: 'remote',
    summary: '关联远程仓库 origin',
    zones: { work: '-', stage: '-', repo: '-', graph: '建立 origin 关联' },
  },
  {
    id: 'push',
    cmd: 'git push',
    insert: 'git push',
    run: 'git push',
    group: 'remote',
    summary: '本地 → 远程（首次：git push -u origin main）',
    zones: { work: '-', stage: '-', repo: 'r', graph: 'origin 指针前移' },
  },
  {
    id: 'fetch',
    cmd: 'git fetch',
    insert: 'git fetch',
    run: 'git fetch',
    group: 'remote',
    summary: '远程 → 本地（只下载，不合并）',
    zones: { work: '-', stage: '-', repo: 'w', graph: '更新 origin/*' },
  },
  {
    id: 'pull',
    cmd: 'git pull',
    insert: 'git pull',
    run: 'git pull',
    group: 'remote',
    summary: '= fetch + 合并（--rebase / --no-rebase 决定方式）',
    zones: { work: '-', stage: '-', repo: 'w', graph: '合并节点 / 快进 / 重放' },
  },

  // ───────── 查询指令 ─────────
  {
    id: 'status',
    cmd: 'git status',
    insert: 'git status',
    run: 'git status',
    group: 'query',
    summary: '当前工作区/暂存区状态（最常用）',
    zones: { work: 'r', stage: 'r', repo: 'r', graph: '只读' },
  },
  {
    id: 'log',
    cmd: 'git log --oneline --graph --all',
    insert: 'git log --oneline --graph --all',
    run: 'git log --oneline --graph --all',
    group: 'query',
    summary: '以图形看历史（配合右侧 graph）',
    zones: { work: '-', stage: '-', repo: 'r', graph: '只读' },
  },
  {
    id: 'diff',
    cmd: 'git diff [--staged]',
    insert: 'git diff',
    run: 'git diff',
    group: 'query',
    summary: '工作区 vs 暂存区；--staged 看暂存 vs 仓库',
    zones: { work: 'r', stage: 'r', repo: 'r', graph: '只读' },
  },
  {
    id: 'branch-vv',
    cmd: 'git branch -vv',
    insert: 'git branch -vv',
    run: 'git branch -vv',
    group: 'query',
    summary: '查看本地分支及其跟踪的远程分支（ahead/behind）',
    zones: { work: '-', stage: '-', repo: 'r', graph: '只读' },
  },
  {
    id: 'reflog',
    cmd: 'git reflog',
    insert: 'git reflog',
    run: 'git reflog',
    group: 'query',
    summary: 'HEAD 移动历史（误删 commit 的后悔药）',
    zones: { work: '-', stage: '-', repo: 'r', graph: '只读' },
  },
]
