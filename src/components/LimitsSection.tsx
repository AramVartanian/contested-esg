import { ArrowTopRightIcon, ChevronDownIcon } from '@radix-ui/react-icons'
import type { ReactNode } from 'react'

import { PAPERS } from '@/lib/structured-data'
import { SectionIntro } from './SectionIntro'

const SOURCES = [
  {
    name: 'EPA Greenhouse Gas Reporting Program',
    href: 'https://www.epa.gov/ghgreporting',
    gives: 'greenhouse gases and methane.',
  },
  {
    name: 'EPA Toxics Release Inventory',
    href: 'https://www.epa.gov/toxics-release-inventory-tri-program',
    gives: 'toxic releases to air, to water and in total, and production waste.',
  },
  {
    name: 'EPA enforcement cases',
    href: 'https://echo.epa.gov/tools/data-downloads',
    gives: 'penalties.',
  },
  {
    name: 'OSHA injury records',
    href: 'https://www.osha.gov/Establishment-Specific-Injury-and-Illness-Data',
    gives: 'injuries, serious injuries and lost or restricted days, per hours worked.',
  },
  {
    name: 'SEC filings',
    href: 'https://www.sec.gov/edgar/search/',
    gives: 'median pay, CEO pay compared with it, shareholder votes on executive pay and on directors, and company size.',
  },
] as const

function More({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="more">
      <summary className="flex min-h-16 items-center justify-between gap-4 py-4 text-lg font-medium">
        {title}
        <ChevronDownIcon aria-hidden="true" className="size-5 shrink-0" />
      </summary>
      <div className="max-w-[65ch] space-y-3 pb-6 leading-relaxed text-muted">{children}</div>
    </details>
  )
}

export function LimitsSection() {
  return (
    <section id="papers" className="shell py-12 sm:py-16">
      <SectionIntro title="The method has a name.">
        Psychologists call it specification curve analysis: run every defensible version, then show all the results.
      </SectionIntro>

      <ul className="card mt-8 divide-y divide-line overflow-hidden">
        {PAPERS.toSorted((a, b) => a.year - b.year).map((paper) => (
          <li key={paper.href} data-reveal className="paper relative grid grid-cols-[4rem_minmax(0,1fr)] items-baseline px-5 py-4 sm:px-7">
            <p className="nums text-muted">{paper.year}</p>
            <div>
              <h3 className="text-lg">
                <a href={paper.href} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0">
                  {paper.title}
                  <ArrowTopRightIcon aria-hidden="true" className="ml-1.5 inline size-4" />
                </a>
              </h3>
              <p className="mt-0.5 text-sm text-muted">
                {paper.authors}, {paper.journal}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="card mt-4 divide-y divide-line px-5 sm:px-7">
        <More title="What is an ESG rating?">
          <p>
            A grade for how a company handles environmental, social and governance topics. Private agencies such as MSCI, Sustainalytics and
            S&amp;P Global publish them, each with its own method and scale.
          </p>
        </More>
        <More title="Can I compare the ratings of two agencies?">
          <p>
            Not directly. MSCI goes from CCC up to AAA and compares a company with its industry. Sustainalytics counts the risk that is left
            over, so a lower number is better. Compare companies inside one agency, and read what it measures first.
          </p>
        </More>
        <More title="What this does not show">
          <p>
            We never swapped what gets counted for a topic, such as turnover for complaints. That is where most of the disagreement between
            agencies comes from, so real ratings can drift even further apart than ours.
          </p>
          <p>
            The 144 formulas are the ones on our list. Someone else would write a different list, so “first under 12” describes our choices
            and is no probability.
          </p>
          <p>
            The exact counts are fragile. We dropped measures and added random errors to the data. Whether you grade standing or progress
            moved ranks most every time. But the number of companies whose rank is no better than a draw went from six to anywhere between
            two and nine.
          </p>
          <p>The 18 energy companies come from the S&amp;P 500, and the data covers 2019 to 2023. It says nothing about other sectors.</p>
        </More>
        <More title="Where the numbers come from">
          <p>
            All of them are public. We grade 14 measures, and compare emissions, releases and penalties with the size of the company: its
            revenue, its assets or its cash flow.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            {SOURCES.map((source) => (
              <li key={source.href}>
                <a className="link" href={source.href} target="_blank" rel="noopener noreferrer">
                  {source.name}
                </a>
                : {source.gives}
              </li>
            ))}
          </ul>
          <p>The hackathon version used other data, so its ranks were different. None of that data is on this site.</p>
        </More>
        <More title="What is missing in the data">
          <p>
            Emissions, toxic releases, penalties and injuries only cover sites in the US. ExxonMobil and Chevron do a lot of their business
            elsewhere, so they can look cleaner here than they are.
          </p>
          <p>
            Halliburton, Baker Hughes and SLB get no greenhouse gas grade, because much of their work happens at customers’ sites and is reported there.
            Toxic releases can only be compared for nine companies. Coterra reported too few years of injuries. Williams reported two offices for 2021 and 87 sites for 2023, so its years cannot be
            compared. A missing measure is skipped, and the others count more.
          </p>
          <p>
            When one of the 18 bought a large company, that company’s emissions count from the day the deal closed. For Occidental and
            Coterra we had to estimate that split. Size is always the figure the company first reported.
          </p>
          <p>
            A measure that starts at zero has no percentage change. A company that went from no penalties to a large one is not marked down
            for it when you grade progress.
          </p>
        </More>
        <More title="Why Halliburton swings from first to last">
          <p>
            Only 46% of shareholder votes backed its executive pay for 2021. For 2023 it was 97%. Formulas that compare just those two years
            reward the jump, and all 12 of its first places do. All 16 of its last places use three-year averages, which keep the bad years
            in.
          </p>
          <p>Without the two measures that come from shareholder votes, Halliburton would never be first.</p>
        </More>
        <More title="The choice we left out">
          <p>
            At the hackathon we had a sixth choice: compare a company with its direct competitors or with the whole sector. Here all 18
            companies are graded as one group, so it changes nothing. We left it out instead of counting every formula twice.
          </p>
        </More>
        <More title="Who did this before us">
          <p>
            Erhart (2022) had already simulated how formula, weights and data provider move the ratings of stock indices. We add every
            version, per company, in one picture.
          </p>
        </More>
      </div>
    </section>
  )
}
