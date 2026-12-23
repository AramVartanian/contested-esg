import { LINKS, PUBLISHED, SITE_DESCRIPTION, SITE_TITLE, SITE_URL, UPDATED } from './site'

export const PAPERS = [
  {
    title: 'Specification curve analysis',
    authors: 'Simonsohn, Simmons and Nelson',
    journal: 'Nature Human Behaviour',
    year: 2020,
    href: 'https://doi.org/10.1038/s41562-020-0912-z',
  },
  {
    title: 'Increasing Transparency Through a Multiverse Analysis',
    authors: 'Steegen, Tuerlinckx, Gelman and Vanpaemel',
    journal: 'Perspectives on Psychological Science',
    year: 2016,
    href: 'https://doi.org/10.1177/1745691616658637',
  },
  {
    title: 'Aggregate Confusion: The Divergence of ESG Ratings',
    authors: 'Berg, Kölbel and Rigobon',
    journal: 'Review of Finance',
    year: 2022,
    href: 'https://doi.org/10.1093/rof/rfac033',
  },
] as const

const AUTHOR = { '@type': 'Person', name: 'Aram Vartanian', url: LINKS.personalSite, sameAs: [LINKS.linkedin] } as const

/** Describes the page to search engines. Everything in here is also visible on the page. */
export const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: 'Contested', inLanguage: 'en' },
    {
      '@type': 'Article',
      headline: SITE_TITLE,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      mainEntityOfPage: SITE_URL,
      image: `${SITE_URL}/opengraph-image`,
      inLanguage: 'en',
      datePublished: PUBLISHED,
      dateModified: UPDATED,
      author: AUTHOR,
      publisher: AUTHOR,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: ['ESG ratings', 'Company sustainability ratings', 'Specification curve analysis'],
      citation: PAPERS.map((paper) => ({
        '@type': 'ScholarlyArticle',
        name: paper.title,
        datePublished: String(paper.year),
        isPartOf: { '@type': 'Periodical', name: paper.journal },
        sameAs: paper.href,
      })),
    },
  ],
} as const

/** Safe to place inside a script element: no `<` can close it early. */
export const structuredDataJson = (): string => JSON.stringify(STRUCTURED_DATA).replaceAll('<', '\\u003c')
