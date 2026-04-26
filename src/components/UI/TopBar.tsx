import { useAppStore } from '../../store/useAppStore'

export default function TopBar() {
  const { theme, toggleTheme } = useAppStore()

  return (
    <div className="flex items-start justify-between w-full pointer-events-none">
      <div className="pointer-events-none">
        <h1
          className="text-2xl font-semibold leading-tight"
          style={{ color: 'var(--fg)', fontFamily: 'var(--font-display)' }}
        >
          Health Rankings
        </h1>
        <p
          className="text-xs mt-0.5"
          style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}
        >
          America's Health Rankings 2025
        </p>
      </div>

      <div className="pointer-events-auto">
        <div
          className="glass flex items-center gap-1 px-2 py-1.5"
          style={{ borderRadius: 10 }}
        >
          <button
            onClick={toggleTheme}
            className="text-xs px-2 py-1 rounded-md transition-colors cursor-pointer"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--fg-muted)',
              fontFamily: 'var(--font-sans)',
            }}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <div style={{ width: 1, height: 16, background: 'var(--surface-border)' }} />
          <button
            className="text-xs px-2 py-1 rounded-md cursor-pointer"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--fg-muted)',
              fontFamily: 'var(--font-sans)',
            }}
            title="About"
          >
            ?
          </button>
        </div>
      </div>
    </div>
  )
}
