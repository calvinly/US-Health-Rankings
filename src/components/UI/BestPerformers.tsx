import { useAppStore } from '../../store/useAppStore'
import { STATE_NAMES } from '../../lib/stateNames'

export default function BestPerformers() {
  const { statesData, activeMeasureId, setSelectedState } = useAppStore()

  const ranked = Object.values(statesData)
    .map((s) => ({
      code: s.code,
      name: STATE_NAMES[s.code] ?? s.code,
      data: s.measures?.[activeMeasureId] ?? s.overall,
    }))
    .filter((s) => s.data?.rank != null)
    .sort((a, b) => (a.data.rank ?? 99) - (b.data.rank ?? 99))
    .slice(0, 5)

  return (
    <div className="glass p-4 w-52">
      <p
        className="text-xs font-semibold tracking-widest uppercase mb-3"
        style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}
      >
        Best Performers
      </p>
      <div className="flex flex-col gap-2">
        {ranked.map(({ code, name, data }) => (
          <button
            key={code}
            onClick={() => setSelectedState(code)}
            className="flex items-center justify-between w-full group cursor-pointer rounded-md px-1 py-0.5 transition-colors"
            style={{ background: 'transparent', border: 'none' }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="text-xs w-4 text-right shrink-0"
                style={{
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--accent)',
                  fontWeight: 500,
                }}
              >
                {data.rank}
              </span>
              <span
                className="text-sm truncate max-w-[110px]"
                style={{ color: 'var(--fg)', fontFamily: 'var(--font-sans)' }}
              >
                {name}
              </span>
            </div>
            <span
              className="text-xs shrink-0"
              style={{ fontFamily: 'var(--font-mono)', color: 'var(--fg-muted)' }}
            >
              {data.score?.toFixed(2) ?? '—'}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
