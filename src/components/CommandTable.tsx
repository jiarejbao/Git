import { COMMANDS, type CmdGroup } from '@/content/commands'
import ZoneBadges from './ZoneBadges'

export default function CommandTable({ group }: { group: CmdGroup }) {
  const rows = COMMANDS.filter((c) => c.group === group)
  return (
    <div className="my-5 overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="bg-[var(--surface-2)]/60 text-left text-muted">
              <th className="px-3 py-2.5 font-semibold">命令</th>
              <th className="px-3 py-2.5 font-semibold">作用</th>
              <th className="px-3 py-2.5 font-semibold">触碰区域</th>
              <th className="px-3 py-2.5 font-semibold">graph</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} className="border-t border-border align-top">
                <td className="whitespace-nowrap px-3 py-2.5">
                  <code className="font-mono text-[12.5px] font-medium text-accent">{c.cmd}</code>
                </td>
                <td className="px-3 py-2.5 text-text">{c.summary}</td>
                <td className="px-3 py-2.5">
                  <ZoneBadges work={c.zones.work} stage={c.zones.stage} repo={c.zones.repo} />
                </td>
                <td className="px-3 py-2.5 text-[12.5px] text-muted">{c.zones.graph}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
