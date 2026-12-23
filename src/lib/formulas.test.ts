import { describe, expect, test } from 'vitest'

import epa from '../../data/public/epa.json'
import governance from '../../data/public/governance.json'
import size from '../../data/public/size.json'
import {
  AXES,
  CHANCE,
  COMPANIES,
  COMPANY_COUNT,
  DEFAULT_FORMULA,
  FORMULA_COUNT,
  IMPROVED,
  companyByTicker,
  describeRange,
  extremeFormula,
  formulaAt,
  formulaIndex,
  formulasAtPlace,
  ordinal,
  rankingFor,
  spreadOf,
} from './formulas'

describe('formula index', () => {
  test('converts every index to a formula and back', () => {
    const indexes = Array.from({ length: FORMULA_COUNT }, (_, index) => index)
    expect(indexes.map((index) => formulaIndex(formulaAt(index)))).toEqual(indexes)
  })
})

describe('claims made on the page', () => {
  const halliburton = companyByTicker('HAL')
  const optionsAt = (ticker: string, place: number, axis: 'direction' | 'window') =>
    new Set(companyByTicker(ticker).places.flatMap((p, index) => (p === place ? [formulaAt(index)[axis]] : [])))

  test('every company has a place under every formula', () => {
    expect(COMPANIES).toHaveLength(COMPANY_COUNT)
    expect(COMPANIES.every((company) => company.places.length === FORMULA_COUNT)).toBe(true)
    expect(FORMULA_COUNT).toBe(144)
  })

  test('Halliburton is first under 12 formulas and last under 16', () => {
    expect(formulasAtPlace(halliburton, 1)).toBe(12)
    expect(formulasAtPlace(halliburton, 18)).toBe(16)
  })

  test('Halliburton is first only on single years and last only on three-year averages', () => {
    expect(optionsAt('HAL', 1, 'window')).toEqual(new Set([0]))
    expect(optionsAt('HAL', 1, 'direction')).toEqual(new Set([IMPROVED]))
    expect(optionsAt('HAL', 18, 'window')).toEqual(new Set([1]))
  })

  test('support for executive pay at Halliburton rose from 46% to 97%', () => {
    const support = governance.HAL.saypay
    expect([support[2], support[4]].map(Math.round)).toEqual([46, 97])
  })

  test('EOG is first on standing and last on progress, Marathon Petroleum the other way round', () => {
    expect([1, 18].map((place) => formulasAtPlace(companyByTicker('EOG'), place))).toEqual([34, 2])
    expect(optionsAt('EOG', 1, 'direction')).toEqual(new Set([0]))
    expect(optionsAt('EOG', 18, 'direction')).toEqual(new Set([IMPROVED]))
    expect(optionsAt('MPC', 1, 'direction')).toEqual(new Set([IMPROVED]))
    expect(optionsAt('MPC', 18, 'direction')).toEqual(new Set([0]))
  })

  test('the emissions example matches the public files', () => {
    const tonnesPerMillion = (ticker: 'MPC' | 'VLO', by: 'revenue' | 'cash_flow') =>
      Math.round(epa[ticker].ghg[4] / (size[ticker][by][4] / 1e6))
    expect((['MPC', 'VLO'] as const).map((t) => (epa[t].ghg[4] / 1e6).toFixed(1))).toEqual(['33.5', '23.5'])
    expect([tonnesPerMillion('MPC', 'revenue'), tonnesPerMillion('VLO', 'revenue')]).toEqual([226, 162])
    expect([tonnesPerMillion('MPC', 'cash_flow'), tonnesPerMillion('VLO', 'cash_flow')]).toEqual([2376, 2548])
  })

  test('exactly six companies are at least as wide as chance', () => {
    const wide = COMPANIES.filter((company) => spreadOf(company) >= CHANCE.q3 - CHANCE.q1).map((c) => c.ticker)
    expect(wide.toSorted()).toEqual(['EOG', 'EXE', 'HAL', 'KMI', 'MPC', 'TRGP'])
  })

  test('SLB has the narrowest middle half, three places', () => {
    expect(spreadOf(companyByTicker('SLB'))).toBe(3)
    expect(Math.min(...COMPANIES.map(spreadOf))).toBe(3)
  })

  test('the middle half spans 6.9 places on average', () => {
    const mean = COMPANIES.reduce((sum, company) => sum + spreadOf(company), 0) / COMPANY_COUNT
    expect(mean).toBeCloseTo(6.9, 1)
  })

  test('switching one choice moves a company by the distances in the chart', () => {
    const averageMove = (axis: (typeof AXES)[number]) => {
      const moves = COMPANIES.flatMap((company) =>
        company.places.flatMap((place, index) => {
          const formula = formulaAt(index)
          return axis.options.flatMap((_, option) =>
            option > formula[axis.id] ? [Math.abs(place - company.places[formulaIndex({ ...formula, [axis.id]: option })])] : [],
          )
        }),
      )
      return Number((moves.reduce((sum, move) => sum + move, 0) / moves.length).toFixed(1))
    }
    const averages = Object.fromEntries(AXES.map((axis) => [axis.id, averageMove(axis)]))
    expect(averages).toEqual({ direction: 6, window: 3.6, scale: 1.6, weights: 2.6, base: 1.2 })
  })
})

describe('ranking', () => {
  test('lists all companies from best to worst', () => {
    const places = rankingFor(DEFAULT_FORMULA).map((row) => row.place)
    expect(places).toHaveLength(COMPANY_COUNT)
    expect(places).toEqual(places.toSorted((a, b) => a - b))
  })

  test('the extreme formula reaches the best and the worst place of each company', () => {
    for (const company of COMPANIES) {
      for (const goal of ['best', 'worst'] as const) {
        const formula = extremeFormula(company, goal, DEFAULT_FORMULA)
        expect(company.places[formulaIndex(formula)]).toBe(company[goal])
      }
    }
  })

  test('keeps the current formula when it is already the extreme one', () => {
    const exxon = companyByTicker('XOM')
    const best = extremeFormula(exxon, 'best', DEFAULT_FORMULA)
    expect(extremeFormula(exxon, 'best', best)).toEqual(best)
  })
})

test('puts a range into words', () => {
  expect(describeRange({ q1: 4.75, q3: 16, best: 1, worst: 18 })).toBe('middle half from 4th to 16th, full range from 1st to 18th')
})

test('writes ordinals', () => {
  expect([1, 2, 3, 4, 11, 12, 13, 18].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '18th'])
})
