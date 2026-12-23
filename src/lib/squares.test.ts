import { expect, test } from 'vitest'

import { between, cameraAt, easeInOut, staggered } from './squares'

test('easing starts at 0, ends at 1 and never leaves that range', () => {
  expect([-1, 0, 0.5, 1, 2].map(easeInOut)).toEqual([0, 0, 0.5, 1, 1])
})

test('a staggered group starts together, ends together and leads with its first square', () => {
  expect([0, 50, 99].map((index) => staggered(0, index, 100))).toEqual([0, 0, 0])
  expect([0, 50, 99].map((index) => staggered(1, index, 100))).toEqual([1, 1, 1])
  expect(staggered(0.5, 0, 100)).toBeGreaterThan(staggered(0.5, 99, 100))
})

test('a square and the camera arrive exactly where they should', () => {
  expect(between({ from: { x: 0, y: 10 }, to: { x: 20, y: 30 } }, 1)).toEqual({ x: 20, y: 30 })
  expect(cameraAt({ x: 5, y: 5, scale: 4 }, { x: 0, y: 0, scale: 1 }, 1)).toBe('translate(0.000 0.000) scale(1.0000)')
})
