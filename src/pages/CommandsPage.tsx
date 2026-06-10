import { PageHeader, Section } from '@/components/Prose'
import Playground from '@/components/Playground'
import CommandTable from '@/components/CommandTable'
import RemoteDecision from '@/components/RemoteDecision'
import Callout from '@/components/Callout'
import DemoCard from '@/components/demo/DemoCard'

const branchScenario = {
  id: 'branch-demo',
  title: '分叉与合并',
  setup: [
    'git init',
    'touch a.txt', 'git add .', 'git commit -m "A"',
    'touch b.txt', 'git add .', 'git commit -m "B"',
  ],
  steps: [
    { cmd: 'git switch -c feature', note: '基于当前提交创建并切到 feature。' },
    { cmd: 'touch feat.txt', note: '在 feature 上改动。' },
    { cmd: 'git add .', note: '暂存。' },
    { cmd: 'git commit -m "feature 提交"', note: 'graph 在 feature 上分叉出一个节点。' },
    { cmd: 'git switch main', note: '切回 main。' },
    { cmd: 'git merge feature', note: 'main 没有新提交 → 快进合并（fast-forward）。' },
  ],
}

export default function CommandsPage() {
  return (
    <div>
      <PageHeader
        index="03"
        title="主要命令（配合 git graph 理解）"
        lead="每条命令都标注它「触碰哪些区域」。下面的演练场把命令库、模拟终端、可视化三者打通：执行任何命令，都能立刻看到四区域与 graph 的变化。"
      />

      <Section id="playground" eyebrow="全站灵魂" title="命令演练场">
        <p>
          最左是<strong>命令库</strong>（按单分支 / 多分支 / 远程协作 / 查询四类分组，可搜索）；中间是<strong>模拟终端</strong>，
          支持自由输入、↑↓ 翻历史、Tab 补全；右边是<strong>可视化</strong>：三条泳道展示文件流转，下方是实时 git graph。
        </p>
        <Playground />
        <Callout kind="info" title="它不是真的在跑 git">
          这是一个浏览器内的内存模型：命令只是对它做变换，不碰你的文件系统。所以可以放心乱试 —— 点「重置演练场」即可还原。
        </Callout>
      </Section>

      <Section id="single" eyebrow="5.1" title="单分支：工作区 / 暂存区 / 本地仓库">
        <p>
          这一组命令在三个区域之间搬运改动。关键区别：<code>add</code> 只影响暂存区、不改 graph；<code>restore</code> 影响工作区 / 暂存；
          <code>rm --cached</code> 只取消跟踪；<code>commit</code> 才在 graph 打节点；<code>reset</code> 回退 commit，但非 <code>--hard</code> 时不动你的改动。
        </p>
        <CommandTable group="single" />

        <h3 className="mb-2 mt-6 text-h3 font-semibold text-text">查询 / 检查指令（看清当前状态，最重要）</h3>
        <CommandTable group="query" />
      </Section>

      <Section id="multi" eyebrow="5.2" title="多分支：git graph 开始分叉">
        <p>
          在同一文件夹下，用分支让不同方向的工作并行推进：<code>merge</code> 汇合、<code>cherry-pick</code> 精挑、<code>rebase</code> 拉直历史。
          下面这组命令负责创建、切换、合并分支。
        </p>
        <CommandTable group="multi" />
        <DemoCard title="演示：创建分支 → 提交 → 合并" scenarios={[branchScenario]} />
      </Section>

      <Section id="remote" eyebrow="5.3" title="远程仓库：多人协作与历史冲突">
        <p>
          本地与远程交互<strong>只有三个核心命令</strong>：<code>push</code>（本地→远程）、<code>fetch</code>（远程→本地，只下载不合并）、
          <code>pull</code>（= fetch + 合并）。真正的难点，是当远程历史与本地历史不一致时的<strong>合并决策</strong>。
        </p>
        <CommandTable group="remote" />

        <h3 className="mb-2 mt-6 text-h3 font-semibold text-text">难点：behind / ahead 的合并决策</h3>
        <p>
          状态 <code>behind X</code> 表示远程多了 X 个你没有的提交，<code>ahead Y</code> 表示你本地多了 Y 个远程没有的提交。
          <strong>点下表任意一行</strong>，看该意图对应的命令如何改变 graph：
        </p>
        <RemoteDecision />

        <Callout kind="danger" title="--force-with-lease 优于 --force">
          <code>--force-with-lease</code> 只在「远程自你上次 fetch 后没被别人改动」时才允许覆盖，远程被他人更新过会拒绝，
          避免误删协作者的提交。能用它就不要用裸 <code>--force</code>。
        </Callout>
      </Section>
    </div>
  )
}
