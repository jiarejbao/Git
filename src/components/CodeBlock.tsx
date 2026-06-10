import { useState } from 'react'
import { highlightBashLine } from '@/lib/highlight'

interface Props {
  code: string
  title?: string
  showCopy?: boolean
  className?: string
}

export default function CodeBlock({ code, title, showCopy = true, className = '' }: Props) {
  const [copied, setCopied] = useState(false)
  const lines = code.replace(/\n$/, '').split('\n')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      /* clipboard 不可用时静默 */
    }
  }

  return (
    <div className={`group relative overflow-hidden rounded-code border border-[#30363d] bg-[var(--code-bg)] ${className}`}>
      {title && (
        <div className="flex items-center gap-2 border-b border-[#21262d] px-4 py-2">
          <span className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
            <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
            <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
          </span>
          <span className="ml-1 font-mono text-[12px] text-[#8b949e]">{title}</span>
        </div>
      )}
      {showCopy && (
        <button
          onClick={copy}
          className="absolute right-2.5 top-2.5 z-10 rounded-md border border-[#30363d] bg-[#161b22]/80 px-2 py-1 font-mono text-[11px] text-[#8b949e] opacity-0 transition-all hover:text-[#e6edf3] group-hover:opacity-100"
        >
          {copied ? '✓ 已复制' : '复制'}
        </button>
      )}
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-code leading-[1.65]">
        <code>
          {lines.map((ln, i) => (
            <div key={i} className="whitespace-pre">
              {ln === '' ? ' ' : highlightBashLine(ln, i)}
            </div>
          ))}
        </code>
      </pre>
    </div>
  )
}
