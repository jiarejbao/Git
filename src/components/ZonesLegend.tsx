import { ZONES } from '@/lib/zones'

export default function ZonesLegend() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {ZONES.map((z, i) => (
        <div key={z.key} className="relative overflow-hidden rounded-card border border-border bg-surface p-4 shadow-card">
          <div className="absolute inset-x-0 top-0 h-1" style={{ background: z.color }} />
          <div className="mb-2 flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg text-[12px] font-bold text-white" style={{ background: z.color }}>
              {i + 1}
            </span>
            <span className="text-[15px] font-semibold text-text">{z.label}</span>
          </div>
          <div className="font-mono text-[11px] text-muted">{z.en}</div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{z.desc}</p>
          <code className="mt-2 inline-block font-mono text-[11px]" style={{ color: z.color }}>
            {z.color}
          </code>
        </div>
      ))}
    </div>
  )
}
