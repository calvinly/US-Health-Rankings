import { useEffect, useRef } from 'react'
import { useAppStore } from './store/useAppStore'
import Map3DScene from './components/Map3D/Map3DScene'
import TopBar from './components/UI/TopBar'
import BestPerformers from './components/UI/BestPerformers'
import Legend from './components/UI/Legend'
import HoverTooltip from './components/UI/HoverTooltip'
import StateDetailPanel from './components/UI/StateDetailPanel'
import ComparePanel from './components/UI/ComparePanel'
import MeasurePanel from './components/UI/MeasurePanel'
import type { StateDatum, Measure } from './types'

export default function App() {
  const {
    theme, setStatesData, setMeasures,
    hoveredState, selectedState, compareState, isCompareMode,
  } = useAppStore()
  const mousePos   = useRef({ x: 0, y: 0 })
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    Promise.all([
      fetch('/states.json').then((r) => r.json() as Promise<Record<string, StateDatum>>),
      fetch('/measures.json').then((r) => r.json() as Promise<Measure[]>),
    ]).then(([states, measures]) => {
      setStatesData(states)
      setMeasures(measures)
    })
  }, [])

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY }
      if (tooltipRef.current) {
        const { x, y } = mousePos.current
        const el   = tooltipRef.current
        const rect = el.getBoundingClientRect()
        el.style.left = `${Math.min(x + 16, window.innerWidth - rect.width - 16)}px`
        el.style.top  = `${Math.max(8, Math.min(y - rect.height / 2, window.innerHeight - rect.height - 8))}px`
      }
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  const showTooltip = !!hoveredState && (!selectedState || isCompareMode)
  const bottomPanel = (() => {
    if (selectedState && compareState) return <ComparePanel />
    if (selectedState) return <StateDetailPanel />
    return <BestPerformers />
  })()

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{
        background: theme === 'dark'
          ? `radial-gradient(ellipse 75% 60% at 50% 55%,
               rgba(180, 130, 60, 0.10) 0%,
               rgba(120, 80, 30, 0.05) 35%,
               transparent 75%),
             var(--bg)`
          : `radial-gradient(ellipse 75% 60% at 50% 55%,
               rgba(180, 83, 9, 0.08) 0%,
               rgba(180, 83, 9, 0.03) 40%,
               transparent 75%),
             var(--bg)`,
        cursor: isCompareMode ? 'crosshair' : 'default',
      }}
    >
      {/* 3D canvas */}
      <div className="absolute inset-0" style={{ zIndex: 0 }}>
        <Map3DScene />
      </div>

      {/* Blocks all map pointer events while a state is selected */}
      {selectedState && (
        <div className="absolute inset-0" style={{ zIndex: 1 }} />
      )}

      {/* Compare mode banner */}
      {isCompareMode && (
        <div
          className="absolute left-1/2 pointer-events-none"
          style={{ top: '52%', transform: 'translateX(-50%)', zIndex: 50 }}
        >
          <div
            className="glass px-5 py-2.5 text-sm"
            style={{
              color: 'var(--accent)',
              fontFamily: 'var(--font-sans)',
              border: '1px solid var(--accent-glow)',
            }}
          >
            Click any state to compare
          </div>
        </div>
      )}

      {/* UI layer — 24px padding on all sides */}
      <div className="absolute inset-0 pointer-events-none" style={{ padding: 24, zIndex: 10 }}>
        {/* Top bar */}
        <TopBar />

        {/* Right column — measure panel + legend */}
        <div
          className="absolute top-0 right-0 bottom-0 flex flex-col gap-4 pointer-events-none"
          style={{ padding: 24 }}
        >
          <div className="pointer-events-auto">
            <MeasurePanel />
          </div>
          <div className="flex-1" />
          <div className="pointer-events-auto">
            <Legend />
          </div>
        </div>

        {/* Bottom-left panel */}
        <div className="absolute bottom-0 left-0 pointer-events-auto" style={{ padding: 24 }}>
          {bottomPanel}
        </div>
      </div>

      {/* Floating hover tooltip */}
      {showTooltip && (
        <div
          ref={tooltipRef}
          className="absolute pointer-events-none"
          style={{ top: 0, left: 0, zIndex: 20 }}
        >
          <HoverTooltip compareMode={isCompareMode} />
        </div>
      )}
    </div>
  )
}
