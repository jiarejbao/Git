import type { Scenario } from '@/lib/scenarios'
import { divergedState, rewrittenRemoteState } from './seeds'

export interface Exercise {
  id: string
  index: number
  stars: number
  title: string
  ref: string // 对应 git.md 小节
  problem: string
  initialGraph: string // ASCII 初始 graph
  idea: string
  commands: string
  scenario: Scenario
}

export const EXERCISES: Exercise[] = [
  {
    id: 'ex1',
    index: 1,
    stars: 1,
    title: '版本回退',
    ref: 'git.md 3.3',
    problem:
      '你在 main 上连续提交了 A → B → C 三个 commit，发现 C 写错了，且尚未 push。如何回到 B 并丢弃 C 的改动？',
    initialGraph: `● A ── ● B ── ● C  (HEAD → main)`,
    idea: '尚未推送 → 用 reset 直接改写本地历史最干净；若 C 已经 push，则改用安全的反向提交 git revert <C> && git push。',
    commands: `git log --oneline            # 找到 B 的哈希
git reset --hard <B-hash>    # 回到 B，丢弃 C
# 若 C 已 push：git revert <C-hash> && git push`,
    scenario: {
      id: 'ex1',
      title: '版本回退',
      setup: [
        'git init',
        'touch A.txt', 'git add .', 'git commit -m "A 功能"',
        'touch B.txt', 'git add .', 'git commit -m "B 功能"',
        'touch C.txt', 'git add .', 'git commit -m "C 写错了"',
      ],
      steps: [
        { cmd: 'git log --oneline', note: '查看历史，定位要回到的 B。' },
        { cmd: 'git reset --hard HEAD~1', note: 'HEAD~1 即 B；--hard 把 C 的提交与改动一起丢弃。' },
      ],
    },
  },
  {
    id: 'ex2',
    index: 2,
    stars: 2,
    title: '只同步一个提交',
    ref: 'git.md 3.6',
    problem:
      'feature 上有 C → D → E 三个提交，其中只有 D 是紧急 bugfix，想立刻把 D（且只有 D）同步到 main，其余先不合并。',
    initialGraph: `main:    ● A ── ● B
                 └─ ● C ── ● D ── ● E  (feature)`,
    idea: '只挑单个提交用 cherry-pick；要把分支全部改动合过来才用 merge。这里 D 是 feature~1（E 的前一个）。',
    commands: `git switch main
git cherry-pick <D-hash>     # 只把 D 应用到 main`,
    scenario: {
      id: 'ex2',
      title: '只同步一个提交',
      setup: [
        'git init',
        'touch A.txt', 'git add .', 'git commit -m "A"',
        'touch B.txt', 'git add .', 'git commit -m "B"',
        'git switch -c feature',
        'touch C.txt', 'git add .', 'git commit -m "C"',
        'touch D.txt', 'git add .', 'git commit -m "D 紧急bugfix"',
        'touch E.txt', 'git add .', 'git commit -m "E"',
        'git switch main',
      ],
      steps: [
        { cmd: 'git switch main', note: '回到要接收提交的 main。' },
        { cmd: 'git cherry-pick feature~1', note: 'feature~1 就是 D；它被复制成 main 上的一个新提交，C、E 不动。' },
      ],
    },
  },
  {
    id: 'ex3',
    index: 3,
    stars: 3,
    title: '远程历史分叉的汇合',
    ref: 'git.md 4.4',
    problem:
      'git branch -vv 显示 bjr [origin/bjr: ahead 2, behind 1]：本地领先 2 个、落后 1 个。要求两边提交都保留。',
    initialGraph: `        ┌─ ● L1 ── ● L2   (bjr，本地 ahead 2)
● ── ● ─┤
        └─ ● R1          (origin/bjr，behind 1)`,
    idea: '两边都要保留 → 用 pull。按是否需要线性历史，在 merge 与 rebase 之间二选一。',
    commands: `git pull --no-rebase origin bjr   # merge：生成合并节点，保留分叉
# 或
git pull --rebase origin bjr      # rebase：把本地 2 个提交重放到远程之后，历史线性`,
    scenario: {
      id: 'ex3',
      title: '远程分叉汇合',
      seed: divergedState,
      steps: [
        { cmd: 'git branch -vv', note: '确认：ahead 2, behind 1。' },
        { cmd: 'git pull --no-rebase origin bjr', note: 'merge 生成合并节点，本地与远程提交都保留。' },
      ],
    },
  },
  {
    id: 'ex4',
    index: 4,
    stars: 3,
    title: '撤销已推送的提交',
    ref: 'git.md 4.5',
    problem:
      '某个已经 push 的提交引入了 bug，且分支是多人协作的公共分支。如何撤销又不破坏协作者的历史？',
    initialGraph: `● A ── ● bug(已push，已被他人拉取)  (HEAD → main, origin/main)`,
    idea: '公共历史不能改写 → 用 revert 生成一个"反做"的新提交，再正常 push。只有确认无人基于该提交工作时，才考虑 reset --hard + force-with-lease。',
    commands: `git revert <bad-commit>      # 生成反向提交
git push`,
    scenario: {
      id: 'ex4',
      title: '撤销已推送提交',
      setup: [
        'git init',
        'touch A.txt', 'git add .', 'git commit -m "A 正常功能"',
        'git remote add origin git@github.com:bjr/demo.git',
        'git push -u origin main',
        'touch bug.js', 'git add .', 'git commit -m "引入 bug 的提交"',
        'git push',
      ],
      steps: [
        { cmd: 'git revert HEAD', note: '生成一个抵消 bug 提交的新提交，历史不被改写。' },
        { cmd: 'git push', note: '正常推送，协作者 pull 即可拿到修复。' },
      ],
    },
  },
  {
    id: 'ex5',
    index: 5,
    stars: 4,
    title: '接住被 force-merge 改写的远程历史',
    ref: 'git.md 第 5 节 · 压轴',
    problem:
      '本地 bjr 拉取后做了若干本地提交；上传时发现远程 bjr 的历史已被 force-merge 整体改写，且远程还新增了更新。目标：保留本地修改 + 接受被改写的新远程历史 + 保留远程新增更改。',
    initialGraph: `旧基底 ● ── ● m1 ── ● m2        (本地 bjr，基于旧基底)
新基底 ● ── ● n1 ── ● n2        (origin/bjr，被改写的新历史+新增)`,
    idea: '基底变了，不能直接 merge/push。把本地独有提交"嫁接"到新远程历史之上，正是 git rebase --onto <新基底> <旧基底> <分支>。三参数：origin/bjr=接受新远程历史+新增；old-base=排除旧历史；bjr=要搬移的本地提交。',
    commands: `git branch bjr-backup                          # 0. 先备份
git fetch origin                               # 1. 取到被改写的新 origin/bjr
git log --oneline && git reflog                # 2. 定位本地修改起点 <old-base>
git rebase --onto origin/bjr <old-base> bjr    # 3. 把 (old-base, bjr] 重放到新基底之后
# 4. 有冲突：解决 → git add → git rebase --continue（放弃用 --abort）
git push --force-with-lease origin bjr         # 6. 历史是重建的，安全强推`,
    scenario: {
      id: 'ex5',
      title: '接住改写的远程历史',
      seed: rewrittenRemoteState,
      steps: [
        { cmd: 'git branch bjr-backup', note: '0. 先备份，操作失误也能找回。' },
        { cmd: 'git fetch origin', note: '1. 取到被改写后的新 origin/bjr（已在图中）。' },
        { cmd: 'git rebase --onto origin/bjr 0ldba5e bjr', note: '3. 把本地独有的 m1、m2 重放到新基底 n2 之后。' },
        { cmd: 'git push --force-with-lease origin bjr', note: '6. 历史是重建的，安全强推回远程。' },
      ],
    },
  },
]
