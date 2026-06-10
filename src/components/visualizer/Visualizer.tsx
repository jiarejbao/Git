import FileZones from './FileZones'
import GitGraph from './GitGraph'
import { useGitStore } from '@/store/GitContext'

export default function Visualizer({ showZones = true }: { showZones?: boolean }) {
  const git = useGitStore((s) => s.git)
  const branch = git.detached ? 'HEAD (detached)' : git.HEAD
  const remote = git.remoteUrl

  return (
    <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-3.5 shadow-card">
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-text">可视化 Visualizer</span>
          {git.initialized ? (
            <span className="chip bg-repo/10 text-repo">on {branch}</span>
          ) : (
            <span className="chip bg-[var(--surface-2)] text-muted">未初始化</span>
          )}
        </div>
        <span className="chip" style={{ background: remote ? '#8B5CF618' : 'var(--surface-2)', color: remote ? '#8B5CF6' : 'var(--text-muted)' }}>
          {remote ? 'origin 已连接' : '无远程'}
        </span>
      </div>

      {showZones && <FileZones />}
      <GitGraph />
    </div>
  )
}
