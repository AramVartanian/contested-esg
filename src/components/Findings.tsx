import { CHANCE, COMPANIES, describeRange, ordinal, spreadOf } from '@/lib/formulas'
import { AXIS_PLACES, RangeTrack, placeToPercent } from './RangeTrack'
import { SectionIntro } from './SectionIntro'

const ROW = 'grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-x-4 sm:grid-cols-[11rem_minmax(0,1fr)_5.5rem] sm:gap-x-6'
const CHANCE_SPAN = CHANCE.q3 - CHANCE.q1

/** Average places a company moves when only this choice is switched, over all companies and matching pairs of formulas. */
const EFFECTS = [
  { choice: 'Where it stands or how it improved', places: 6.0 },
  { choice: 'Which years', places: 3.6 },
  { choice: 'What counts most', places: 2.6 },
  { choice: 'How it becomes a grade', places: 1.6 },
  { choice: 'What you divide by', places: 1.2 },
] as const
const LARGEST_EFFECT = EFFECTS[0].places

function axisShift(index: number): string {
  if (index === 0) return '0'
  return index === AXIS_PLACES.length - 1 ? '-100%' : '-50%'
}

const formatSpan = (places: number): string => `${Number.isInteger(places) ? places : places.toFixed(1)} places`

function RangeChart() {
  const companies = COMPANIES.toSorted((a, b) => spreadOf(a) - spreadOf(b) || a.name.localeCompare(b.name))
  return (
    <figure className="card p-5 sm:p-7">
      <ul>
        <li className={`${ROW} pb-2 text-sm text-muted`} aria-hidden="true">
          <span />
          <span className="nums relative h-5">
            {AXIS_PLACES.map((place, index) => (
              <span
                key={place}
                className="absolute"
                style={{ left: `${placeToPercent(place)}%`, transform: `translateX(${axisShift(index)})` }}
              >
                {ordinal(place)}
              </span>
            ))}
          </span>
          <span className="hidden text-right sm:block">bar spans</span>
        </li>
        <li className={`${ROW} mb-2 border-b border-line pb-2`}>
          <span className="text-muted">Pure chance</span>
          <RangeTrack q1={CHANCE.q1} q3={CHANCE.q3} isReference />
          <span className="nums sr-only text-right text-sm text-muted sm:not-sr-only">
            <span className="sr-only">bar spans </span>
            {formatSpan(CHANCE_SPAN)}
          </span>
        </li>
        {companies.map((company) => (
          <li key={company.ticker} className={`range-row -mx-2 rounded-lg px-2 ${ROW}`}>
            <span className="text-[0.9375rem] leading-tight sm:text-base">
              {company.name}
              <span className="sr-only">
                : {describeRange(company)}
                {spreadOf(company) >= CHANCE_SPAN && ', at least as wide as pure chance'}
              </span>
            </span>
            <RangeTrack
              q1={company.q1}
              q3={company.q3}
              best={company.best}
              worst={company.worst}
              isStrong={spreadOf(company) >= CHANCE_SPAN}
            />
            <span className="nums sr-only text-right text-sm text-muted sm:not-sr-only">
              <span className="sr-only">bar spans </span>
              {formatSpan(Math.round(spreadOf(company)))}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className="mt-5 max-w-[70ch] text-sm text-muted">
        Bar: where the middle half of the 144 formulas put the company. Line: every place it gets.
      </figcaption>
    </figure>
  )
}

function EffectChart() {
  return (
    <figure className="card p-5 sm:p-7">
      <ul className="space-y-4">
        {EFFECTS.map((effect, index) => (
          <li key={effect.choice}>
            <div className="flex items-baseline justify-between gap-4">
              <span>{effect.choice}</span>
              <span className="nums shrink-0">{effect.places.toFixed(1)} places</span>
            </div>
            <div aria-hidden="true" className="mt-1.5 h-2 rounded-[3px] bg-tint">
              <div
                data-grow
                className={`h-full rounded-[3px] ${index === 0 ? 'bg-improved' : 'bg-stands/50'}`}
                style={{ width: `${(effect.places / LARGEST_EFFECT) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <figcaption className="mt-5 text-sm text-muted">
        Average move out of 18 places when only this choice is switched.
      </figcaption>
    </figure>
  )
}

export function Findings() {
  return (
    <section id="findings" className="shell py-12 sm:py-16">
      <SectionIntro title="Six of the 18 ranks are no better than a draw.">
        The longer the bar, the less a single rank tells you. The six orange ones are at least as long as pure chance.
      </SectionIntro>
      <div className="mt-8">
        <RangeChart />
      </div>

      <div className="mt-14 sm:mt-20">
        <h2 className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.1] tracking-[-0.025em]">Clean and getting cleaner are two different questions.</h2>
        <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-14">
          <p className="max-w-[48ch] text-lg leading-relaxed text-muted">
            Switch from where a company stands to how it improved, and it moves six places on average. That is more than twice as far as
            changing what counts most.
          </p>
          <EffectChart />
        </div>
      </div>
    </section>
  )
}
