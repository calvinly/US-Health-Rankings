import { useAppStore } from '../../store/useAppStore'

const CATEGORIES = [
  { id: 'outcomes',    label: 'Health Outcomes' },
  { id: 'behaviors',   label: 'Behaviors' },
  { id: 'clinical',    label: 'Clinical Care' },
  { id: 'social',      label: 'Social & Economic' },
  { id: 'environment', label: 'Physical Environment' },
]

export default function MeasurePanel() {
  const { measures, activeMeasureId, setActiveMeasure } = useAppStore()

  const active = measures.find((m) => m.id === activeMeasureId)
  const activeCatId = active?.category ?? null

  const byCategory = measures.reduce<Record<string, typeof measures>>((acc, m) => {
    if (!acc[m.category]) acc[m.category] = []
    acc[m.category].push(m)
    return acc
  }, {})

  const isOverallActive = activeMeasureId === 'Overall' || !active

  return (
    <div
      className="glass flex flex-col py-2"
      style={{ width: 210, maxHeight: 'calc(100vh - 120px)', overflowY: 'auto', scrollbarWidth: 'thin' }}
    >
      {/* Overall */}
      <button
        onClick={() => setActiveMeasure('Overall')}
        className="w-full text-left px-3 py-2 rounded-md transition-colors cursor-pointer"
        style={{
          background: isOverallActive ? 'var(--accent-dim)' : 'transparent',
          border: 'none',
          color: isOverallActive ? 'var(--accent)' : 'var(--fg)',
          fontFamily: 'var(--font-sans)',
          fontSize: 13,
          fontWeight: isOverallActive ? 600 : 500,
        }}
      >
        Overall Rankings
      </button>

      {/* Divider */}
      <div style={{ height: 1, background: 'var(--surface-border)', margin: '6px 12px' }} />

      {/* Category groups */}
      {CATEGORIES.map(({ id: catId, label }) => {
        const catMeasures = byCategory[catId] ?? []
        if (catMeasures.length === 0) return null

        const isCatActive = catId === activeCatId
        const isExpanded = isCatActive

        return (
          <div key={catId}>
            <button
              onClick={() => setActiveMeasure(catMeasures[0].id)}
              className="w-full text-left px-3 py-2 rounded-md flex items-center justify-between transition-colors cursor-pointer"
              style={{
                background: isCatActive ? 'var(--accent-dim)' : 'transparent',
                border: 'none',
                color: isCatActive ? 'var(--accent)' : 'var(--fg)',
                fontFamily: 'var(--font-sans)',
                fontSize: 13,
                fontWeight: isCatActive ? 600 : 500,
              }}
            >
              <span>{label}</span>
              {catMeasures.length > 1 && (
                <svg
                  width="10" height="10" viewBox="0 0 12 12"
                  style={{
                    color: isCatActive ? 'var(--accent)' : 'var(--fg-muted)',
                    transform: isExpanded ? 'rotate(180deg)' : 'none',
                    transition: 'transform 180ms',
                    flexShrink: 0,
                  }}
                >
                  <path d="M2 4 L6 8 L10 4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>

            {/* Sub-measures — visible when this category is active */}
            {isExpanded && catMeasures.length > 1 && (
              <div className="flex flex-col pb-1">
                {catMeasures.map((m) => {
                  const isActiveM = m.id === activeMeasureId
                  return (
                    <button
                      key={m.id}
                      onClick={() => setActiveMeasure(m.id)}
                      className="w-full text-left rounded-md px-3 py-1.5 transition-colors cursor-pointer"
                      style={{
                        paddingLeft: 20,
                        background: isActiveM ? 'var(--accent-dim)' : 'transparent',
                        border: 'none',
                        color: isActiveM ? 'var(--accent)' : 'var(--fg-muted)',
                        fontFamily: 'var(--font-sans)',
                        fontSize: 12,
                        fontWeight: isActiveM ? 600 : 400,
                      }}
                    >
                      {m.label}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
