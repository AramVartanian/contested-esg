'use client'

import { useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon } from '@radix-ui/react-icons'

import {
  AXES,
  COMPANIES,
  DEFAULT_FORMULA,
  companyByTicker,
  describeRange,
  extremeFormula,
  formulaIndex,
  ordinal,
  rankingFor,
} from '@/lib/formulas'
import type { AxisId, Company, Formula } from '@/lib/formulas'
import { RangeTrack } from './RangeTrack'

const ROW_HEIGHT = 44
const DEFAULT_TICKER = 'HAL'

interface ToolState {
  readonly formula: Formula
  readonly previous: Formula | null
}

const placeUnder = (company: Company, formula: Formula): number => company.places[formulaIndex(formula)]

function describeMove(company: Company, { formula, previous }: ToolState): string {
  const now = placeUnder(company, formula)
  if (!previous) return `${company.name} is ${ordinal(now)} of 18 under this formula.`
  const before = placeUnder(company, previous)
  if (now === before) return `${company.name} stays ${ordinal(now)}.`
  return `${company.name} ${now < before ? 'climbs' : 'falls'} from ${ordinal(before)} to ${ordinal(now)}.`
}

/** The company that moved furthest with the last change, unless it is the one already described. */
function describeBiggestMove({ formula, previous }: ToolState, followed: Company): string | null {
  if (!previous) return null
  const distance = (company: Company) => Math.abs(placeUnder(company, formula) - placeUnder(company, previous))
  const mover = COMPANIES.reduce((furthest, company) => (distance(company) > distance(furthest) ? company : furthest))
  if (mover.ticker === followed.ticker || distance(mover) === 0) return null
  return `Biggest move: ${mover.name}, ${ordinal(placeUnder(mover, previous))} to ${ordinal(placeUnder(mover, formula))}.`
}

interface ChoiceProps {
  readonly axis: (typeof AXES)[number]
  readonly value: number
  readonly onChange: (axis: AxisId, value: number) => void
}

function Choice({ axis, value, onChange }: ChoiceProps) {
  return (
    <fieldset>
      <legend className="font-medium">{axis.question}</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {axis.options.map((option, index) => (
          <label
            key={option}
            className="btn btn-sm btn-tint cursor-pointer has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
          >
            <span>
              <input type="radio" name={axis.id} checked={index === value} onChange={() => onChange(axis.id, index)} className="sr-only" />
              {option}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/**
 * Rows keep one fixed order in the page and only their transform changes, so they glide instead of jumping.
 * Screen readers get the sorted list. The company menu does the same job as clicking a row.
 */
function Ranking({ formula, followed, onFollow }: { formula: Formula; followed: string; onFollow: (ticker: string) => void }) {
  const ranking = rankingFor(formula)

  return (
    <>
      <ol aria-label="Ranking under this formula" className="sr-only">
        {ranking.map(({ company, place }) => (
          <li key={company.ticker}>
            {ordinal(place)}: {company.name}, {describeRange(company)}
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className="relative" style={{ height: COMPANIES.length * ROW_HEIGHT }}>
        {COMPANIES.map((company) => {
          const index = ranking.findIndex((row) => row.company.ticker === company.ticker)
          const place = ranking[index].place
          return (
            <div
              key={company.ticker}
              onClick={() => onFollow(company.ticker)}
              className={`rank-row absolute inset-x-0 top-0 grid cursor-pointer grid-cols-[2.25rem_8.75rem_minmax(0,1fr)] items-center gap-x-2 rounded-xl px-3 sm:grid-cols-[2.75rem_11rem_minmax(0,1fr)] sm:gap-x-4 ${
                company.ticker === followed ? 'z-[1] bg-tint font-medium' : 'hover:bg-tint/60'
              }`}
              style={{ height: ROW_HEIGHT, transform: `translateY(${index * ROW_HEIGHT}px)` }}
            >
              <span className="nums">{ordinal(place)}</span>
              <span className="truncate text-[0.875rem] sm:text-base">{company.name}</span>
              <RangeTrack q1={company.q1} q3={company.q3} best={company.best} worst={company.worst} place={place} />
            </div>
          )
        })}
      </div>
    </>
  )
}

/** Pick a formula, watch the ranking reorder, or ask for the formula that flatters one company. */
export function FormulaTool() {
  const [state, setState] = useState<ToolState>({ formula: DEFAULT_FORMULA, previous: null })
  const [ticker, setTicker] = useState(DEFAULT_TICKER)
  const company = companyByTicker(ticker)

  const apply = (formula: Formula) => setState((current) => ({ formula, previous: current.formula }))
  const handleChoice = (axis: AxisId, value: number) => apply({ ...state.formula, [axis]: value })
  const handleFollow = (next: string) => {
    setTicker(next)
    setState((current) => ({ ...current, previous: null }))
  }
  const biggestMove = describeBiggestMove(state, company)

  return (
    <div className="card grid lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)]">
      <div className="p-5 sm:p-8 lg:border-r lg:border-line">
        <div className="space-y-6">
          {AXES.map((axis) => (
            <Choice key={axis.id} axis={axis} value={state.formula[axis.id]} onChange={handleChoice} />
          ))}
        </div>

        <div className="mt-8 border-t border-line pt-6">
          <label className="font-medium" htmlFor="followed">
            Or start from the result you want
          </label>
          <div className="relative mt-3">
            <select
              id="followed"
              value={ticker}
              onChange={(event) => handleFollow(event.target.value)}
              className="block h-11 w-full appearance-none rounded-xl border border-ink/40 bg-surface pr-10 pl-3.5"
            >
              {COMPANIES.toSorted((a, b) => a.name.localeCompare(b.name)).map((option) => (
                <option key={option.ticker} value={option.ticker}>
                  {option.name}
                </option>
              ))}
            </select>
            <ChevronDownIcon aria-hidden="true" className="pointer-events-none absolute top-3.5 right-3.5 size-4" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn btn-ink" onClick={() => apply(extremeFormula(company, 'best', state.formula))}>
              <ArrowUpIcon aria-hidden="true" />
              <span>Make it look good</span>
            </button>
            <button type="button" className="btn btn-ink" onClick={() => apply(extremeFormula(company, 'worst', state.formula))}>
              <ArrowDownIcon aria-hidden="true" />
              <span>Make it look bad</span>
            </button>
          </div>
        </div>

        <div
          aria-live="polite"
          className="sticky bottom-0 -mx-5 mt-4 -mb-5 min-h-22 rounded-b-3xl bg-surface px-5 py-3 max-lg:border-t max-lg:border-line sm:-mx-8 sm:-mb-8 sm:px-8 lg:static"
        >
          <p className="text-lg font-medium">{describeMove(company, state)}</p>
          {biggestMove && <p className="mt-1 text-muted">{biggestMove}</p>}
        </div>
      </div>

      <div className="min-w-0 border-t border-line p-2 sm:p-5 lg:border-t-0">
        <Ranking formula={state.formula} followed={ticker} onFollow={handleFollow} />
        <p className="px-3 pt-4 pb-3 text-sm text-muted">
          Black square: the place under your formula. Bar: the middle half of all 144 formulas. Line: every place it can get.
        </p>
      </div>
    </div>
  )
}
