/** The ranking behind the headline: two real rankings, one where the company is first and one where it is last. */
import { COMPANIES, companyByTicker, formulaAt, rankingFor } from './formulas'

export const HERO_COMPANY = companyByTicker('HAL')

/** What the headline says. Scrolling goes from one to the other. */
const VISITED_PLACES = [1, COMPANIES.length] as const

export interface HeroStep {
  readonly place: number
  /** For each company, in the order of COMPANIES: its position in this ranking, 0 for first. */
  readonly positions: readonly number[]
}

function stepAt(place: number): HeroStep {
  const index = HERO_COMPANY.places.indexOf(place)
  if (index < 0) throw new Error(`No formula puts ${HERO_COMPANY.name} at place ${place}`)
  const ranking = rankingFor(formulaAt(index))
  return { place, positions: COMPANIES.map((company) => ranking.findIndex((row) => row.company.ticker === company.ticker)) }
}

export const HERO_STEPS: readonly HeroStep[] = VISITED_PLACES.map(stepAt)
export const HERO_INDEX = COMPANIES.findIndex(({ ticker }) => ticker === HERO_COMPANY.ticker)
