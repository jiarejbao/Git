import type { ReactNode } from 'react'

type Kind = 'info' | 'warning' | 'danger' | 'tip'

const STYLES: Record<Kind, { bar: string; bg: string; icon: ReactNode; label: string }> = {
  info: {
    bar: '#3B82F6',
    bg: 'rgba(59,130,246,.08)',
    label: '说明',
    icon: <path d="M12 16v-4M12 8h.01" />,
  },
  tip: {
    bar: '#10B981',
    bg: 'rgba(16,185,129,.08)',
    label: '提示',
    icon: <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3M15 17c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2" />,
  },
  warning: {
    bar: '#F59E0B',
    bg: 'rgba(245,158,11,.1)',
    label: '注意',
    icon: <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />,
  },
  danger: {
    bar: '#F43F5E',
    bg: 'rgba(244,63,94,.1)',
    label: '危险',
    icon: <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />,
  },
}

export default function Callout({
  kind = 'info',
  title,
  children,
}: {
  kind?: Kind
  title?: string
  children: ReactNode
}) {
  const s = STYLES[kind]
  return (
    <div
      className="my-5 flex gap-3 rounded-xl border border-border p-4"
      style={{ background: s.bg, borderLeft: `3px solid ${s.bar}` }}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke={s.bar}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mt-0.5 shrink-0"
      >
        {s.icon}
      </svg>
      <div className="min-w-0 text-[14.5px] leading-relaxed text-text">
        <span className="mr-1.5 font-semibold" style={{ color: s.bar }}>
          {title ?? s.label}
        </span>
        <span className="text-[var(--text-muted)]">·</span> {children}
      </div>
    </div>
  )
}
