import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '../../store/useAppStore'

const CATEGORIES = [
  { id: 'overall',     label: 'Overall' },
  { id: 'outcomes',    label: 'Health Outcomes' },
  { id: 'behaviors',   label: 'Behaviors' },
  { id: 'clinical',    label: 'Clinical Care' },
  { id: 'social',      label: 'Social & Economic' },
  { id: 'environment', label: 'Physical Environment' },
]

export default function MeasurePicker() {
  const { measures, activeMeasureId, setActiveMeasure } = useAppStore()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  const active = measures.find((m) => m.id === activeMeasureId)
  const activeCat = CATEGORIES.find((c) => c.id === active?.category)

  const byCategory = measures.reduce<Record<string, typeof measures>>((acc, m) => {
    if (!acc[m.category]) acc[m.category] = []
    acc[m.category].push(m)
    return acc
  }, {})

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="glass flex items-center gap-3 px-4 py-2 cursor-pointer transition-colors"
        style={{
          fontFamily: 'var(--font-sans)',
          color: 'var(--fg)',
          border: 'none',
          minWidth: 220,
        }}
      >
        <div className="flex flex-col items-start flex-1">
          <span
            className="text-[10px] font-semibold tracking-widest uppercase"
            style={{ color: 'var(--fg-muted)' }}
          >
            {activeCat?.label ?? 'Measure'}
          </span>
          <span className="text-sm font-medium leading-tight">
            {active?.label ?? 'Select measure'}
          </span>
        </div>
        <svg
          width="12" height="12" viewBox="0 0 12 12"
          style={{ color: 'var(--fg-muted)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 160ms' }}
        >
          <path d="M2 4 L6 8 L10 4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          className="glass absolute right-0 mt-2 p-2 flex flex-col gap-0.5 w-64 max-h-[70vh] overflow-y-auto"
          style={{ scrollbarWidth: 'thin', zIndex: 50 }}
        >
          {CATEGORIES.map(({ id: catId, label: catLabel }) => {
            const catMeasures = byCategory[catId] ?? []
            if (catMeasures.length === 0) return null
            return (
              <div key={catId}>
                <p
                  className="text-[10px] font-semibold tracking-widest uppercase mt-2 mb-1 px-2"
                  style={{ color: 'var(--fg-muted)', fontFamily: 'var(--font-sans)' }}
                >
                  {catLabel}
                </p>
                {catMeasures.map((m) => {
                  const isActive = m.id === activeMeasureId
                  return (
                    <button
                      key={m.id}
                      onClick={() => { setActiveMeasure(m.id); setOpen(false) }}
                      className="w-full text-left rounded-md px-2.5 py-1.5 text-sm transition-colors cursor-pointer"
                      style={{
                        fontFamily: 'var(--font-sans)',
                        background: isActive ? 'var(--accent-dim)' : 'transparent',
                        color: isActive ? 'var(--accent)' : 'var(--fg)',
                        fontWeight: isActive ? 600 : 400,
                        border: 'none',
                      }}
                    >
                      {m.label}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
