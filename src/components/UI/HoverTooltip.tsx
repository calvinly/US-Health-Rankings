import { useAppStore } from '../../store/useAppStore'
import { STATE_NAMES } from '../../lib/stateNames'

interface Props {
  compareMode?: boolean
}

export default function HoverTooltip({ compareMode }: Props) {
  const { hoveredState, statesData, activeMeasureId, measures } = useAppStore()

  if (!hoveredState) return null

  const state = statesData[hoveredState]
  if (!state) return null

  const mData   = state.measures?.[activeMeasureId] ?? state.overall
  const measure = measures.find((m) => m.id === activeMeasureId)
  const name    = STATE_NAMES[hoveredState] ?? hoveredState

  const rankSuffix = (r: number) => {
    if (r === 1) return 'st'
    if (r === 2) return 'nd'
    if (r === 3) return 'rd'
    return 'th'
  }

  return (
    <div
      className="glass px-4 py-3 flex flex-col gap-1 pointer-events-none"
      style={{ minWidth: 180 }}
    >
      <p
        className="text-xs font-semibold tracking-widest uppercase"
        style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}
      >
        {measure?.label ?? 'Overall'}
      </p>
      <p
        className="text-base font-semibold"
        style={{ color: 'var(--fg)', fontFamily: 'var(--font-display)' }}
      >
        {name}
      </p>
      {mData?.rank != null && (
        <p
          className="text-2xl font-semibold leading-none mt-0.5"
          style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}
        >
          #{mData.rank}
          <span className="text-sm ml-0.5" style={{ color: 'var(--fg-muted)' }}>
            {rankSuffix(mData.rank)}
          </span>
        </p>
      )}
      {mData?.score != null && (
        <p className="text-xs" style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-mono)' }}>
          Score: {mData.score.toFixed(3)}
        </p>
      )}
      <p className="text-[11px] mt-1" style={{ color: 'var(--fg-subtle)', fontFamily: 'var(--font-sans)' }}>
        {compareMode ? 'Click to compare →' : 'Click to explore →'}
      </p>
    </div>
  )
}
