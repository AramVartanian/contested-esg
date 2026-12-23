import { COMPANY_COUNT, FORMULA_COUNT, companyByTicker, formulasAtPlace } from '@/lib/formulas'
import { SectionIntro } from './SectionIntro'
import { SquareField } from './SquareField'

const EXAMPLE = companyByTicker('HAL')

/** What the 144 formulas from the section above do to one company. This is where the claim in the hero is shown. */
export function ExampleSection() {
  const first = formulasAtPlace(EXAMPLE, 1)
  const last = formulasAtPlace(EXAMPLE, COMPANY_COUNT)

  return (
    <section id="example" className="shell py-12 sm:pb-16 scene:pt-0">
      <SectionIntro title={`${EXAMPLE.name} is first ${first} times and last ${last} times.`}>
        The same {FORMULA_COUNT} squares, sorted by the place each formula gives it among {COMPANY_COUNT} energy companies.
      </SectionIntro>
      <div className="frame mt-8 p-4 sm:p-7">
        <SquareField company={EXAMPLE} />
      </div>
    </section>
  )
}
