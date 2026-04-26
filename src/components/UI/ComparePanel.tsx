import { useEffect, useState } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { STATE_NAMES } from '../../lib/stateNames'

const rankColor = (rank: number | null | undefined) => {
  if (rank == null) return 'var(--fg-muted)'
  if (rank <= 10)  return '#E8B24A'
  if (rank <= 25)  return '#86EFAC'
  if (rank <= 40)  return 'var(--fg-muted)'
  return '#F87171'
}

const RankBadge = ({ rank }: { rank: number | null | undefined }) => (
  <span
    className="text-sm font-semibold tabular-nums"
    style={{ color: rankColor(rank), fontFamily: 'var(--font-mono)' }}
  >
    {rank != null ? `#${rank}` : '—'}
  </span>
)

export default function ComparePanel() {
  const { selectedState, compareState, statesData, measures, setSelectedState } = useAppStore()

  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(id)
  }, [])

  if (!selectedState || !compareState) return null

  const stateA = statesData[selectedState]
  const stateB = statesData[compareState]
  if (!stateA || !stateB) return null

  const nameA = STATE_NAMES[selectedState] ?? selectedState
  const nameB = STATE_NAMES[compareState]  ?? compareState

  // Build comparison rows: all measures where both states have data,
  // sorted by rank difference (most divergent first)
  const rows = measures
    .filter((m) => m.id !== 'Overall')
    .map((m) => ({
      label:  m.label,
      rankA:  stateA.measures?.[m.id]?.rank ?? null,
      rankB:  stateB.measures?.[m.id]?.rank ?? null,
    }))
    .filter((r) => r.rankA != null && r.rankB != null)
    .sort((a, b) => Math.abs((a.rankA ?? 0) - (a.rankB ?? 0)) - Math.abs((b.rankA ?? 0) - (b.rankB ?? 0)))
    .reverse()
    .slice(0, 8)

  const overallA = stateA.overall
  const overallB = stateB.overall

  return (
    <div
      className="glass flex flex-col gap-4 p-5 max-h-[520px] overflow-y-auto"
      style={{
        scrollbarWidth: 'none',
        width: 420,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(16px) scale(0.97)',
        transition: 'opacity 0.38s ease, transform 0.38s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-[10px] font-semibold tracking-widest uppercase mb-2"
            style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}>
            Comparing
          </p>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <p className="text-lg font-semibold uppercase tracking-wide"
                style={{ color: 'var(--fg)', fontFamily: 'var(--font-display)' }}>
                {nameA}
              </p>
              {overallA?.rank != null && (
                <p className="text-xs" style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}>
                  #{overallA.rank} overall
                </p>
              )}
            </div>
            <span style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}>vs</span>
            <div className="flex-1 text-right">
              <p className="text-lg font-semibold uppercase tracking-wide"
                style={{ color: '#60A8E0', fontFamily: 'var(--font-display)' }}>
                {nameB}
              </p>
              {overallB?.rank != null && (
                <p className="text-xs" style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}>
                  #{overallB.rank} overall
                </p>
              )}
            </div>
          </div>
        </div>
        <button
          onClick={() => setSelectedState(null)}
          className="text-xs cursor-pointer transition-opacity hover:opacity-70 shrink-0 mt-1"
          style={{ color: 'var(--accent)', fontFamily: 'var(--font-sans)', background: 'none', border: 'none' }}
        >
          ← Back
        </button>
      </div>

      {/* Overall score bar */}
      {overallA?.score != null && overallB?.score != null && (
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-xs" style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-mono)' }}>
              {overallA.score.toFixed(2)}
            </span>
            <span className="text-[10px] font-semibold tracking-widest uppercase"
              style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}>
              Overall score
            </span>
            <span className="text-xs" style={{ color: '#60A8E0', fontFamily: 'var(--font-mono)' }}>
              {overallB.score.toFixed(2)}
            </span>
          </div>
          <div className="relative h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-border)' }}>
            {/* Both scores as segments from center */}
            <div
              className="absolute inset-y-0 rounded-full"
              style={{
                background: 'var(--accent)',
                width: `${(overallA.score / 1) * 50}%`,
                right: '50%',
              }}
            />
            <div
              className="absolute inset-y-0 rounded-full"
              style={{
                background: '#60A8E0',
                width: `${(overallB.score / 1) * 50}%`,
                left: '50%',
              }}
            />
          </div>
        </div>
      )}

      <div style={{ height: 1, background: 'var(--surface-border)' }} />

      {/* Biggest differences */}
      <div>
        <p className="text-[10px] font-semibold tracking-widest uppercase mb-2"
          style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}>
          Biggest differences
        </p>
        <div className="flex flex-col gap-0.5">
          {/* Column headers */}
          <div className="flex items-center justify-between py-1 text-[10px] font-semibold tracking-widest uppercase"
            style={{ color: 'var(--fg-subtle)', fontFamily: 'var(--font-sans)', borderBottom: '1px solid var(--surface-border)' }}>
            <span style={{ width: 80, textAlign: 'right', paddingRight: 8 }}>{nameA.slice(0, 3).toUpperCase()}</span>
            <span className="flex-1 text-center">Measure</span>
            <span style={{ width: 80, textAlign: 'left', paddingLeft: 8 }}>{nameB.slice(0, 3).toUpperCase()}</span>
          </div>
          {rows.map((row) => {
            const diff = (row.rankA ?? 0) - (row.rankB ?? 0)
            return (
              <div
                key={row.label}
                className="flex items-center justify-between py-1.5"
                style={{ borderBottom: '1px solid var(--surface-border)' }}
              >
                <div style={{ width: 80, textAlign: 'right', paddingRight: 8 }}>
                  <RankBadge rank={row.rankA} />
                </div>
                <div className="flex-1 flex flex-col items-center gap-0.5">
                  <span className="text-xs text-center leading-tight"
                    style={{ color: 'var(--fg)', fontFamily: 'var(--font-sans)' }}>
                    {row.label}
                  </span>
                  {diff !== 0 && (
                    <span className="text-[10px]"
                      style={{ color: diff < 0 ? 'var(--accent)' : '#60A8E0', fontFamily: 'var(--font-mono)' }}>
                      {diff < 0 ? `${nameA.slice(0,3)} better by ${Math.abs(diff)}` : `${nameB.slice(0,3)} better by ${Math.abs(diff)}`}
                    </span>
                  )}
                </div>
                <div style={{ width: 80, textAlign: 'left', paddingLeft: 8 }}>
                  <RankBadge rank={row.rankB} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
