import type { ReactNode } from 'react'

export function PageHeader({
  index,
  title,
  lead,
}: {
  index: string
  title: string
  lead: ReactNode
}) {
  return (
    <header className="mb-10 animate-fade-up">
      <div className="mb-3 flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-[14px] font-bold text-white">
          {index}
        </span>
        <span className="font-mono text-[13px] uppercase tracking-wider text-muted">Chapter {index}</span>
      </div>
      <h1 className="text-h1 font-bold tracking-tight text-text">{title}</h1>
      <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted">{lead}</p>
    </header>
  )
}

export function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id?: string
  eyebrow?: string
  title?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="mb-14 scroll-mt-24">
      {(eyebrow || title) && (
        <div className="mb-5">
          {eyebrow && (
            <div className="mb-1.5 font-mono text-[12px] font-medium uppercase tracking-wider text-accent">
              {eyebrow}
            </div>
          )}
          {title && <h2 className="text-h2 font-bold tracking-tight text-text">{title}</h2>}
        </div>
      )}
      <div className="prose-zh">{children}</div>
    </section>
  )
}

export function H3({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h3 id={id} className="mb-3 mt-8 scroll-mt-24 text-h3 font-semibold text-text">
      {children}
    </h3>
  )
}
