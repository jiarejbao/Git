import { Link } from 'react-router-dom'
import { PageHeader, Section } from '@/components/Prose'
import DemoCard from '@/components/demo/DemoCard'
import ZonesLegend from '@/components/ZonesLegend'
import VersionDiagram from '@/components/diagrams/VersionDiagram'
import CollabDiagram from '@/components/diagrams/CollabDiagram'
import Callout from '@/components/Callout'
import { PAGES } from '@/lib/nav'

const heroScenario = {
  id: 'hero',
  title: '看见命令改变图',
  setup: [] as string[],
  steps: [
    { cmd: 'git init', note: '初始化仓库，默认分支 main。' },
    { cmd: 'touch app.js', note: '新建文件 → 落在工作区（蓝）。' },
    { cmd: 'git add app.js', note: 'add：文件滑入暂存区（琥珀）。' },
    { cmd: 'git commit -m "first commit"', note: 'commit：graph 长出第一个绿色节点。' },
    { cmd: 'touch style.css', note: '再加一个文件到工作区。' },
    { cmd: 'git add .', note: '暂存全部改动。' },
    { cmd: 'git commit -m "add style"', note: '再提交 —— 节点 +1，历史在生长。' },
  ],
}

export default function IntroPage() {
  return (
    <div>
      <PageHeader
        index="01"
        title="Git：看见每一次提交"
        lead="Git 是版本管理与团队协作工具。本站用统一的「四区域配色」和一张实时生长的 git graph，让你看见每条命令到底改变了什么。"
      />

      <Section id="hero" eyebrow="3 秒感受" title="命令 → 图变化">
        <p>
          下面是一个<strong>真正可交互</strong>的模拟终端：点「下一步」逐条执行，右侧的文件卡片会在工作区 / 暂存区 / 仓库之间移动，
          graph 也会随 <code>commit</code> 实时长出节点。你也可以直接在终端里自由输入命令。
        </p>
        <DemoCard scenarios={[heroScenario]} />
      </Section>

      <Section id="what" eyebrow="论点一 / 二" title="Git 是版本管理工具">
        <p>
          Git 在文件夹下生成 <code>.git</code> 子目录，记录所有版本之间的更改。理解 Git，必须先理解一个文件在三个区域之间的流转，
          再加上一个共享的远程仓库 —— 这四个区域贯穿全站，配色固定不变，形成肌肉记忆：
        </p>
        <div className="my-5">
          <ZonesLegend />
        </div>
        <Callout kind="tip" title="一次提交的生命周期">
          工作区 <code>git add</code> → 暂存区 <code>git commit</code> → 本地仓库 <code>git push</code> → 远程仓库。
          全站的图示、命令表、终端输出都用这套颜色。
        </Callout>
      </Section>

      <Section id="version" eyebrow="论点三" title="版本 = 分支 + 更改">
        <p>
          Git 定义的「版本」并不是一个孤立的文件，而是<strong>某条分支上、某次更改形成的快照</strong>。
          左边是分支与节点，右边是这次更改的 diff（红删绿增）—— 点击左侧任一节点，右侧切换到它对应的更改：
        </p>
        <div className="my-5">
          <VersionDiagram />
        </div>
      </Section>

      <Section id="collab" eyebrow="论点四" title="Git 是团队协作工具">
        <p>
          Git 不只管理本地版本，还能把改动上传到远程仓库（GitHub / Gitee 等），与协作者拉取、合并。
          一个中心远程仓库，多个开发者各自的本地仓库，<code>push</code> 把本地推上去、<code>pull</code> 把别人的改动拉下来，
          让多人改动有序汇合：
        </p>
        <div className="my-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <CollabDiagram />
          <div className="flex flex-col justify-center gap-3">
            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="mb-1 flex items-center gap-2 text-[14px] font-semibold text-repo">
                <span className="h-2.5 w-2.5 rounded-full bg-repo" /> push
              </div>
              <p className="text-[13.5px] text-muted">把你本地的提交上传到远程，让协作者能看到。</p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="mb-1 flex items-center gap-2 text-[14px] font-semibold text-remote">
                <span className="h-2.5 w-2.5 rounded-full bg-remote" /> pull / fetch
              </div>
              <p className="text-[13.5px] text-muted">把远程（协作者）的提交取回本地，再决定如何合并。</p>
            </div>
          </div>
        </div>
      </Section>

      <Section id="toc" eyebrow="从这里开始" title="三步走完整路径">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {PAGES.slice(1).map((p) => (
            <Link
              key={p.path}
              to={p.path}
              className="group rounded-card border border-border bg-surface p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-card-lg"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-soft text-[15px] font-bold text-accent">
                  {p.index}
                </span>
                <span className="text-muted transition-transform group-hover:translate-x-1">→</span>
              </div>
              <div className="text-[16px] font-semibold text-text">{p.title}</div>
              <div className="mt-1 text-[13px] text-muted">{p.subtitle}</div>
            </Link>
          ))}
        </div>
      </Section>
    </div>
  )
}
