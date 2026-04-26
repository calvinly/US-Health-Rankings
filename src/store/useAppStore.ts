import { create } from 'zustand'
import type { StateDatum, Measure, Theme } from '../types'

interface AppState {
  // Data
  statesData: Record<string, StateDatum>
  measures: Measure[]
  stateCentroids: Record<string, [number, number, number]>

  // UI state
  activeMeasureId: string
  hoveredState: string | null
  selectedState: string | null
  compareState: string | null
  isCompareMode: boolean
  theme: Theme

  // Actions
  setStatesData: (d: Record<string, StateDatum>) => void
  setMeasures: (m: Measure[]) => void
  setStateCentroids: (c: Record<string, [number, number, number]>) => void
  setActiveMeasure: (id: string) => void
  setHoveredState: (code: string | null) => void
  setSelectedState: (code: string | null) => void
  setCompareState: (code: string | null) => void
  setCompareMode: (on: boolean) => void
  toggleTheme: () => void
}

export const useAppStore = create<AppState>((set) => ({
  statesData: {},
  measures: [],
  stateCentroids: {},
  activeMeasureId: 'Overall',
  hoveredState: null,
  selectedState: null,
  compareState: null,
  isCompareMode: false,
  theme: 'dark',

  setStatesData: (d) => set({ statesData: d }),
  setMeasures: (m) => set({ measures: m }),
  setStateCentroids: (c) => set({ stateCentroids: c }),
  setActiveMeasure: (id) => set({ activeMeasureId: id, hoveredState: null }),
  setHoveredState: (code) => set({ hoveredState: code }),
  setSelectedState: (code) =>
    set({ selectedState: code, hoveredState: null, compareState: null, isCompareMode: false }),
  setCompareState: (code) => set({ compareState: code, isCompareMode: false }),
  setCompareMode: (on) => set({ isCompareMode: on }),
  toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
}))
