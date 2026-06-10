import { GitProvider, useGitApi } from '@/store/GitContext'
import { buildState } from '@/lib/scenarios'
import CommandPalette from './CommandPalette'
import Terminal from './terminal/Terminal'
import Visualizer from './visualizer/Visualizer'

const SEED = [
  'git init',
  'touch app.js',
  'git add app.js',
  'git commit -m "init 项目骨架"',
  'touch style.css',
]

function Toolbar() {
  const api = useGitApi()
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <span className="text-[13px] text-muted">
        左侧命令库点「插入终端 / 在演示中运行」，或直接在终端输入。右侧实时显示四区域与 graph。
      </span>
      <button onClick={() => api.getState().reset(buildState(SEED))} className="btn-ghost ml-auto text-[12.5px]">
        ↻ 重置演练场
      </button>
    </div>
  )
}

export default function Playground() {
  return (
    <GitProvider initial={buildState(SEED)}>
      <div className="my-5">
        <Toolbar />
        <div className="grid gap-3 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="lg:h-[460px]">
            <CommandPalette />
          </div>
          <Terminal minHeight={400} />
          <div className="lg:col-span-2 xl:col-span-1">
            <Visualizer />
          </div>
        </div>
      </div>
    </GitProvider>
  )
}
