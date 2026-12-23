import { expect, test } from 'vitest'

import { PUBLISHED, SITE_DESCRIPTION, SITE_TITLE, UPDATED } from './site'
import { STRUCTURED_DATA, structuredDataJson } from './structured-data'

test('structured data is valid JSON and cannot close its script element', () => {
  const json = structuredDataJson()
  expect(json).not.toContain('<')
  expect(JSON.parse(json)).toEqual(STRUCTURED_DATA)
})

test('title and description fit into a search result', () => {
  expect(SITE_TITLE.length).toBeLessThanOrEqual(60)
  expect(SITE_DESCRIPTION.length).toBeGreaterThanOrEqual(110)
  expect(SITE_DESCRIPTION.length).toBeLessThanOrEqual(160)
})

test('dates are real days and the update is not before the publication', () => {
  for (const day of [PUBLISHED, UPDATED]) expect(new Date(day).toISOString().slice(0, 10)).toBe(day)
  expect(UPDATED >= PUBLISHED).toBe(true)
})
