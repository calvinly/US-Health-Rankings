export interface MeasureData {
  rank: number | null
  score: number | null
  value: number | null
  year: string
}

export interface StateDatum {
  code: string
  overall: MeasureData
  measures: Record<string, MeasureData>
}

export interface Measure {
  id: string
  label: string
  category: 'overall' | 'outcomes' | 'behaviors' | 'clinical' | 'social' | 'environment'
  unit: string
  higherIsBetter: boolean
}

export type Theme = 'dark' | 'light'
