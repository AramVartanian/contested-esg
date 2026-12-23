import { SectionIntro } from './SectionIntro'

const COLUMNS = { fine: 'Could be fine', warning: 'Could be a warning' } as const

const RESULTS = [
  { result: 'Many people quit', fine: 'A plant closed and the work was over.', warning: 'Something is wrong there.' },
  { result: 'Hardly anyone complains', fine: 'It is a fair workplace.', warning: 'Nobody dares to speak up.' },
  { result: 'People say they are happy', fine: 'They are.', warning: 'The questions pushed them there.' },
] as const

const ROW = 'grid gap-x-8 gap-y-3 px-5 sm:px-7 md:grid-cols-3'

/** Three things you could count, and two honest readings of each. Read it row by row. */
export function MeasureSection() {
  return (
    <section id="measuring" className="shell py-12 sm:py-16">
      <SectionIntro title="How do you measure a good place to work?">
        You have to count something. But whatever you count, the result can mean two things.
      </SectionIntro>
      <div className="card mt-8">
        <div aria-hidden="true" className={`${ROW} border-b border-line py-3 text-sm text-muted max-md:hidden`}>
          <span>You count</span>
          <span>{COLUMNS.fine}</span>
          <span>{COLUMNS.warning}</span>
        </div>
        <ul className="divide-y divide-line">
          {RESULTS.map(({ result, fine, warning }) => (
            <li key={result} className={`${ROW} py-5 text-lg`}>
              <h3 className="text-xl">{result}</h3>
              <p>
                <span className="block text-sm text-muted md:sr-only">{COLUMNS.fine}: </span>
                {fine}
              </p>
              <p>
                <span className="block text-sm text-muted md:sr-only">{COLUMNS.warning}: </span>
                {warning}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
