const host = process.env.VERCEL_PROJECT_PRODUCTION_URL

export const SITE_URL = host ? `https://${host}` : 'http://localhost:4840'
export const SITE_TITLE = 'Why ESG ratings disagree: 144 formulas tested | Contested'
export const SITE_DESCRIPTION =
  'ESG ratings disagree mostly because agencies measure differently. See 18 energy companies ranked under 144 formulas, then pick your own.'

/** Change UPDATED when the text or the numbers on the page change. */
export const PUBLISHED = '2026-12-23'
export const UPDATED = '2026-12-23'

export const LINKS = {
  personalSite: 'https://aram-site.vercel.app',
  linkedin: 'https://www.linkedin.com/in/aramvartanian1',
} as const
