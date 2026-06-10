import { GitProvider } from '@/store/GitContext'
import Terminal from '../terminal/Terminal'
import Visualizer from '../visualizer/Visualizer'
import ScenarioControls from './ScenarioControls'
import { buildState, initialFor, type Scenario } from '@/lib/scenarios'

interface Props {
  title?: string
  scenarios?: Scenario[]
  resetTo?: string[]
  showZones?: boolean
  terminalMinHeight?: number
}

/** 独立演示卡片：自带 store，终端 + 可视化 + 场景控制。 */
export default function DemoCard({ title, scenarios = [], resetTo, showZones = true, terminalMinHeight = 230 }: Props) {
  const initial = scenarios[0] ? initialFor(scenarios[0]) : buildState(resetTo)
  return (
    <GitProvider initial={initial}>
      <div className="my-6 overflow-hidden rounded-card border border-border bg-[var(--surface-2)]/40 p-3 shadow-card sm:p-4">
        {title && (
          <div className="mb-3 flex items-center gap-2 px-0.5">
            <span className="h-4 w-1 rounded-full bg-accent" />
            <h4 className="text-[15px] font-semibold text-text">{title}</h4>
            <span className="ml-auto chip bg-surface text-muted">交互演示</span>
          </div>
        )}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Terminal minHeight={terminalMinHeight} />
          <Visualizer showZones={showZones} />
        </div>
        <div className="mt-3.5">
          <ScenarioControls scenarios={scenarios} resetTo={resetTo} />
        </div>
      </div>
    </GitProvider>
  )
}
