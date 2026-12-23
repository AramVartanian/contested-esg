import { describe, expect, test } from 'vitest'

import { COMPANY_COUNT } from './formulas'
import { HERO_INDEX, HERO_STEPS } from './hero-ranking'

describe('hero ranking', () => {
  test('every step gives each company a position of its own', () => {
    for (const { positions } of HERO_STEPS) {
      expect(positions.toSorted((a, b) => a - b)).toEqual(Array.from({ length: COMPANY_COUNT }, (_, index) => index))
    }
  })

  test('the marked company goes from first straight to last', () => {
    expect(HERO_STEPS[0].positions[HERO_INDEX]).toBe(0)
    expect(HERO_STEPS[1].positions[HERO_INDEX]).toBe(COMPANY_COUNT - 1)
  })

  test('the place in the label matches where the column stands', () => {
    for (const { place, positions } of HERO_STEPS) expect(positions[HERO_INDEX]).toBe(place - 1)
  })
})
