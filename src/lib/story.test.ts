import { describe, expect, test } from 'vitest'

import { AXES, FORMULA_COUNT } from './formulas'
import { CAUSES, CAUSE_FIELD, CAUSE_SQUARES, CHOICES, FULL_GRID, GRIDS, GROWTH_SQUARES, PITCH, countOf, framing } from './story'

const key = ({ x, y }: { x: number; y: number }) => `${x},${y}`

describe('disagreement squares', () => {
  test('one hundred squares cover all causes', () => {
    expect(CAUSES.reduce((sum, cause) => sum + cause.share, 0)).toBe(100)
    expect(CAUSE_SQUARES).toHaveLength(100)
  })

  test('no two squares overlap and all stay inside the field, together or apart', () => {
    for (const state of ['together', 'apart'] as const) {
      const points = CAUSE_SQUARES.map((square) => square[state])
      expect(new Set(points.map(key)).size).toBe(100)
      expect(points.every((p) => p.x >= 0 && p.x + PITCH <= CAUSE_FIELD.width && p.y >= 0 && p.y + PITCH <= CAUSE_FIELD.height)).toBe(true)
    }
  })

  test('the bars are full rectangles that start at the same left edge', () => {
    for (const cause of CAUSES) {
      const bar = CAUSE_SQUARES.filter((square) => square.cause === cause.id).map(({ apart }) => apart)
      const columns = new Set(bar.map(({ x }) => x))
      const rows = new Set(bar.map(({ y }) => y))
      expect(Math.min(...columns)).toBe(0)
      expect(columns.size * rows.size).toBe(cause.share)
      expect(rows.size).toBe(2)
    }
  })
})

describe('formula growth', () => {
  test('each choice multiplies the squares up to 144', () => {
    expect(GRIDS.map(countOf)).toEqual([1, 3, 6, 12, 36, 144])
    expect(countOf(FULL_GRID)).toBe(FORMULA_COUNT)
  })

  test('every new square splits off from one that already exists', () => {
    for (const square of GROWTH_SQUARES.filter(({ step }) => step > 0)) {
      const parent = GROWTH_SQUARES.find(({ at }) => key(at) === key(square.from))
      expect(parent && parent.step < square.step).toBe(true)
    }
  })

  test('half of the squares grade progress, and later copies keep their colour', () => {
    expect(GROWTH_SQUARES.filter(({ isImproved }) => isImproved)).toHaveLength(FORMULA_COUNT / 2)
    expect(GROWTH_SQUARES.filter(({ step }) => step < 2).some(({ isImproved }) => isImproved)).toBe(false)
  })

  test('offers the same options as the tool', () => {
    const inTool = AXES.map((axis) => axis.options.join()).toSorted()
    const inStory = CHOICES.map(({ options }) => options.join())
    expect(inStory.toSorted()).toEqual(inTool)
  })

  test('frames the full grid without zoom', () => {
    expect(framing(FULL_GRID)).toEqual({ scale: 1, x: 0, y: 0 })
  })
})
