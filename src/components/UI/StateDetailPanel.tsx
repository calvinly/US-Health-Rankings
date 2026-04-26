import { useEffect, useState } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { STATE_NAMES } from '../../lib/stateNames'

const ordinal = (n: number) => {
  if (n === 1) return '1st'
  if (n === 2) return '2nd'
  if (n === 3) return '3rd'
  return `${n}th`
}

export default function StateDetailPanel() {
  const {
    selectedState, compareState, isCompareMode,
    statesData, measures, setSelectedState, setCompareMode,
  } = useAppStore()

  // Slide-in on mount
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(id)
  }, [])

  if (!selectedState) return null
  const state = statesData[selectedState]
  if (!state) return null

  const name    = STATE_NAMES[selectedState] ?? selectedState
  const overall = state.overall

  const sorted = measures
    .filter((m) => m.id !== 'Overall')
    .map((m) => ({ measure: m, data: state.measures?.[m.id] }))
    .filter((x) => x.data?.rank != null)
    .sort((a, b) => (a.data!.rank ?? 99) - (b.data!.rank ?? 99))

  const top    = sorted.slice(0, 4)
  const bottom = sorted.slice(-4).reverse()

  return (
    <div
      className="glass flex flex-col gap-4 p-5 w-64 max-h-[520px] overflow-y-auto"
      style={{
        scrollbarWidth: 'none',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(16px) scale(0.97)',
        transition: 'opacity 0.38s ease, transform 0.38s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Back */}
      <button
        onClick={() => setSelectedState(null)}
        className="flex items-center gap-1.5 text-xs cursor-pointer transition-opacity hover:opacity-70 self-start"
        style={{ color: 'var(--accent)', fontFamily: 'var(--font-sans)', background: 'none', border: 'none' }}
      >
        ← Back to map
      </button>

      {/* Hero */}
      <div>
        <h2
          className="text-2xl font-semibold tracking-wide uppercase"
          style={{ color: 'var(--fg)', fontFamily: 'var(--font-display)', letterSpacing: '0.04em' }}
        >
          {name}
        </h2>
        {overall?.rank != null && (
          <p className="text-xs mt-0.5" style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}>
            {ordinal(overall.rank)} overall · 2025
          </p>
        )}
      </div>

      {/* Score */}
      {overall?.score != null && (
        <div>
          <p
            className="text-4xl font-semibold leading-none"
            style={{ color: 'var(--accent)', fontFamily: 'var(--font-display)' }}
          >
            {overall.score.toFixed(2)}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}>
            composite score
          </p>
        </div>
      )}

      <div style={{ height: 1, background: 'var(--surface-border)' }} />

      {/* Top performers */}
      <div>
        <p
          className="text-[10px] font-semibold tracking-widest uppercase mb-2"
          style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}
        >
          Top performers
        </p>
        {top.map(({ measure, data }) => (
          <div
            key={measure.id}
            className="flex items-center justify-between py-1.5"
            style={{ borderBottom: '1px solid var(--surface-border)' }}
          >
            <span className="text-sm" style={{ color: 'var(--fg)', fontFamily: 'var(--font-sans)' }}>
              {measure.label}
            </span>
            <span className="text-sm font-medium" style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              #{data?.rank}
            </span>
          </div>
        ))}
      </div>

      {/* Needs improvement */}
      <div>
        <p
          className="text-[10px] font-semibold tracking-widest uppercase mb-2"
          style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}
        >
          Needs improvement
        </p>
        {bottom.map(({ measure, data }) => (
          <div
            key={measure.id}
            className="flex items-center justify-between py-1.5"
            style={{ borderBottom: '1px solid var(--surface-border)' }}
          >
            <span className="text-sm" style={{ color: 'var(--fg)', fontFamily: 'var(--font-sans)' }}>
              {measure.label}
            </span>
            <span className="text-sm font-medium" style={{ color: '#EF4444', fontFamily: 'var(--font-mono)' }}>
              #{data?.rank}
            </span>
          </div>
        ))}
      </div>

      <div style={{ height: 1, background: 'var(--surface-border)' }} />

      {/* Compare button / compare mode hint */}
      {compareState ? (
        <p className="text-xs" style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}>
          Comparing with {STATE_NAMES[compareState] ?? compareState}
        </p>
      ) : isCompareMode ? (
        <div
          className="rounded-lg px-3 py-2 text-xs"
          style={{
            background: 'var(--accent-dim)',
            border: '1px solid var(--accent-glow)',
            color: 'var(--accent)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          Click any state on the map to compare →
        </div>
      ) : (
        <button
          onClick={() => setCompareMode(true)}
          className="text-xs text-left cursor-pointer hover:opacity-70 transition-opacity"
          style={{ color: 'var(--accent)', fontFamily: 'var(--font-sans)', background: 'none', border: 'none' }}
        >
          Compare states ↔
        </button>
      )}
    </div>
  )
}
