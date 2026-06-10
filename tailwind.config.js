/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Semantic theme tokens (driven by CSS variables -> src/styles/index.css)
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        text: 'var(--text)',
        muted: 'var(--text-muted)',
        accent: 'var(--accent)',
        'accent-soft': 'var(--accent-soft)',
        border: 'var(--border)',
        'code-bg': 'var(--code-bg)',
        // The four Git zones — fixed across the whole site
        work: '#3B82F6', // 工作区  Working Directory (blue)
        stage: '#F59E0B', // 暂存区  Staging / Index (amber)
        repo: '#10B981', // 本地仓库 Local Repo (green)
        remote: '#8B5CF6', // 远程仓库 Remote (purple)
      },
      borderRadius: {
        card: '16px',
        code: '12px',
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans SC', 'PingFang SC', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,.06), 0 8px 24px rgba(0,0,0,.04)',
        'card-lg': '0 4px 12px rgba(0,0,0,.08), 0 16px 48px rgba(0,0,0,.06)',
      },
      fontSize: {
        h1: ['36px', { lineHeight: '1.25', fontWeight: '700' }],
        h2: ['26px', { lineHeight: '1.3', fontWeight: '700' }],
        h3: ['20px', { lineHeight: '1.4', fontWeight: '600' }],
        body: ['16px', { lineHeight: '1.6' }],
        code: ['14.5px', { lineHeight: '1.6' }],
        caption: ['13px', { lineHeight: '1.5' }],
      },
      keyframes: {
        'pop-in': {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '60%': { transform: 'scale(1.15)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'fade-up': {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        blink: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
      },
      animation: {
        'pop-in': 'pop-in .35s cubic-bezier(.34,1.56,.64,1)',
        'fade-up': 'fade-up .3s ease-out',
        blink: 'blink 1s step-end infinite',
      },
    },
  },
  plugins: [],
}
