import placesByTicker from './places.json'

/**
 * 18 S&P 500 energy companies, each ranked under every formula from ETHack
 * 2026, on public data. Written by scripts/data/rank.py. A formula is one option from each of five axes.
 */

export const AXES = [
  {
    id: 'direction',
    question: 'What do you grade?',
    options: ['Where it stands', 'How it improved'],
  },
  {
    id: 'window',
    question: 'Which years?',
    options: ['Latest year', 'Three-year average'],
  },
  {
    id: 'base',
    question: 'Divide by what?',
    options: ['Revenue', 'Assets', 'Cash flow'],
  },
  {
    id: 'scale',
    question: 'How does it become a grade?',
    options: ['By rank', 'Plain scale', 'Log scale'],
  },
  {
    id: 'weights',
    question: 'What counts most?',
    options: ['All equal', 'Environment', 'Social', 'Governance'],
  },
] as const

export type AxisId = (typeof AXES)[number]['id']
export type Formula = Readonly<Record<AxisId, number>>

export interface Company {
  readonly ticker: string
  readonly name: string
  readonly places: readonly number[]
  readonly q1: number
  readonly q3: number
  readonly best: number
  readonly worst: number
}

export interface RankedCompany {
  readonly company: Company
  readonly place: number
}

/** Order in which places.json was written, slowest axis first. */
const STORAGE_ORDER: readonly { readonly id: AxisId; readonly size: number }[] = [
  { id: 'base', size: 3 },
  { id: 'window', size: 2 },
  { id: 'direction', size: 2 },
  { id: 'scale', size: 3 },
  { id: 'weights', size: 4 },
]

export const FORMULA_COUNT = 144
export const COMPANY_COUNT = 18
export const IMPROVED = 1

/** Middle half of a rank drawn at random from 1 to 18: 5.25 to 13.75. */
export const CHANCE = { q1: 5.25, q3: 13.75 } as const

export const DEFAULT_FORMULA: Formula = { direction: 0, window: 0, base: 0, scale: 0, weights: 0 }

const NAMES: Readonly<Record<keyof typeof placesByTicker, string>> = {
  BKR: 'Baker Hughes',
  COP: 'ConocoPhillips',
  CTRA: 'Coterra',
  CVX: 'Chevron',
  DVN: 'Devon',
  EOG: 'EOG Resources',
  EXE: 'Expand Energy',
  FANG: 'Diamondback',
  HAL: 'Halliburton',
  KMI: 'Kinder Morgan',
  MPC: 'Marathon Petroleum',
  OXY: 'Occidental',
  PSX: 'Phillips 66',
  SLB: 'SLB',
  TRGP: 'Targa Resources',
  VLO: 'Valero',
  WMB: 'Williams',
  XOM: 'ExxonMobil',
}

export function formulaIndex(formula: Formula): number {
  return STORAGE_ORDER.reduce((index, axis) => index * axis.size + formula[axis.id], 0)
}

export function formulaAt(index: number): Formula {
  const { formula } = STORAGE_ORDER.reduceRight(
    (acc, axis) => ({
      rest: Math.floor(acc.rest / axis.size),
      formula: { ...acc.formula, [axis.id]: acc.rest % axis.size },
    }),
    { rest: index, formula: DEFAULT_FORMULA },
  )
  return formula
}

/** Linear interpolation between order statistics. */
function quantile(values: readonly number[], share: number): number {
  const sorted = values.toSorted((a, b) => a - b)
  const position = (sorted.length - 1) * share
  const low = Math.floor(position)
  const high = Math.ceil(position)
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low)
}

export const COMPANIES: readonly Company[] = (Object.keys(NAMES) as (keyof typeof NAMES)[]).map((ticker) => {
  const places: readonly number[] = placesByTicker[ticker]
  return {
    ticker,
    name: NAMES[ticker],
    places,
    q1: quantile(places, 0.25),
    q3: quantile(places, 0.75),
    best: Math.min(...places),
    worst: Math.max(...places),
  }
})

export function companyByTicker(ticker: string): Company {
  const company = COMPANIES.find((candidate) => candidate.ticker === ticker)
  if (!company) throw new Error(`No company with ticker ${ticker}`)
  return company
}

export const spreadOf = (company: Company): number => company.q3 - company.q1

/** How many of the 144 formulas put the company at exactly this place. */
export const formulasAtPlace = (company: Company, place: number): number =>
  company.places.filter((candidate) => candidate === place).length

export function rankingFor(formula: Formula): readonly RankedCompany[] {
  const index = formulaIndex(formula)
  return COMPANIES.map((company) => ({ company, place: company.places[index] })).toSorted(
    (a, b) => a.place - b.place || a.company.name.localeCompare(b.company.name),
  )
}

const choicesChanged = (a: Formula, b: Formula): number => AXES.filter((axis) => a[axis.id] !== b[axis.id]).length

/** The formula that ranks the company highest or lowest, staying as close as possible to the current one. */
export function extremeFormula(company: Company, goal: 'best' | 'worst', from: Formula): Formula {
  const target = company[goal]
  return company.places
    .flatMap((place, index) => (place === target ? [formulaAt(index)] : []))
    .reduce((nearest, candidate) => (choicesChanged(candidate, from) < choicesChanged(nearest, from) ? candidate : nearest))
}

export function ordinal(place: number): string {
  const whole = Math.floor(place)
  const lastTwo = whole % 100
  const suffixes: Readonly<Record<number, string>> = { 1: 'st', 2: 'nd', 3: 'rd' }
  const suffix = lastTwo >= 11 && lastTwo <= 13 ? 'th' : (suffixes[whole % 10] ?? 'th')
  return `${whole}${suffix}`
}

/** The range in words, for readers who cannot see the chart. */
export function describeRange({ q1, q3, best, worst }: Pick<Company, 'q1' | 'q3' | 'best' | 'worst'>): string {
  return `middle half from ${ordinal(q1)} to ${ordinal(q3)}, full range from ${ordinal(best)} to ${ordinal(worst)}`
}

export function describeFormula(formula: Formula): string {
  return AXES.map((axis) => axis.options[formula[axis.id]]).join(', ')
}
