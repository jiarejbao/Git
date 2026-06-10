export default function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0">
      <rect width="32" height="32" rx="8" fill="var(--accent)" />
      <g stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none">
        <line x1="9" y1="9" x2="9" y2="23" />
        <path d="M9 15 q7 0 11 0" />
      </g>
      <circle cx="9" cy="9" r="2.7" fill="#fff" />
      <circle cx="9" cy="23" r="2.7" fill="#fff" />
      <circle cx="22" cy="15" r="2.7" fill="#fff" />
    </svg>
  )
}
