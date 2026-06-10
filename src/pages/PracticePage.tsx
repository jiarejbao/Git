import { PageHeader, Section } from '@/components/Prose'
import ExerciseCard from '@/components/ExerciseCard'
import Callout from '@/components/Callout'
import { EXERCISES } from '@/content/exercises'

export default function PracticePage() {
  return (
    <div>
      <PageHeader
        index="04"
        title="实战示例"
        lead="难度递进的五道实战题。每题先只显示题目与初始 graph，点「展开答案」后再揭示思路、命令与可重放的演示 —— 先自己想，再对照。"
      />

      <Callout kind="tip" title="怎么用这一页">
        每道题对应一个真实场景。先读题、看初始 graph，自己想命令；再展开答案，用「在演示中重放」单步执行，
        看 graph 一步步变成结果的样子。展开状态会记到本地浏览器。
      </Callout>

      <Section>
        <div className="flex flex-col gap-6">
          {EXERCISES.map((ex) => (
            <div key={ex.id} id={ex.id}>
              <ExerciseCard ex={ex} />
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="rounded-card border border-border bg-surface p-6 text-center shadow-card">
          <div className="text-[15px] font-semibold text-text">走完四页，你已经能「看见」Git 了 🎉</div>
          <p className="mx-auto mt-2 max-w-xl text-[14px] text-muted">
            四个区域的颜色、graph 的分叉与汇合、本地与远程的分界 —— 这些画面会变成你的直觉。
            回到<a className="text-accent" href="/commands">命令演练场</a>继续自由探索吧。
          </p>
        </div>
      </Section>
    </div>
  )
}
