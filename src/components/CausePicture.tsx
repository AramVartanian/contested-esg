import { AGREEMENT, CAUSES, CAUSE_FIELD, CAUSE_LABEL_SHARE, CAUSE_SQUARES, SQUARE } from '@/lib/story'
import type { CauseId } from '@/lib/story'

const FILL: Readonly<Record<CauseId, string>> = {
  measurement: 'var(--stands)',
  scope: 'var(--scope)',
  weights: 'var(--improved)',
}

export function AgreementTrack() {
  return (
    <figure>
      <p className="nums font-display text-[clamp(4rem,7vw,5.5rem)] leading-none font-medium tracking-[-0.04em]">{AGREEMENT}</p>
      <div aria-hidden="true" className="mt-6">
        <div className="relative h-2.5 rounded-[3px] bg-tint">
          <div data-agreement className="h-full rounded-[3px] bg-stands" style={{ width: `${AGREEMENT * 100}%` }} />
        </div>
        <div className="mt-3 flex justify-between text-sm text-muted">
          <span>0, no agreement</span>
          <span>1, full agreement</span>
        </div>
      </div>
      <figcaption className="sr-only">Average correlation between the ratings of six large agencies.</figcaption>
    </figure>
  )
}

interface CauseBarsProps {
  /** While the squares are still one block they carry no labels. */
  readonly isSorted: boolean
}

export function CauseBars({ isSorted }: CauseBarsProps) {
  return (
    <figure data-sorted={isSorted} className="cause-bars relative">
      <svg viewBox={`0 0 ${CAUSE_FIELD.width} ${CAUSE_FIELD.height}`} aria-hidden="true" className="block w-full">
        {CAUSE_SQUARES.map(({ id, cause, apart }) => (
          <rect
            key={id}
            data-cause-square={id}
            width={SQUARE}
            height={SQUARE}
            rx="1.5"
            transform={`translate(${apart.x} ${apart.y})`}
            style={{ fill: FILL[cause] }}
          />
        ))}
      </svg>
      <figcaption className="absolute inset-0 grid grid-rows-3">
        {CAUSES.map((cause) => (
          <div key={cause.id}>
            <p className="cause-label flex flex-wrap content-end items-baseline gap-x-3 pb-1.5 sm:pb-3" style={{ height: `${CAUSE_LABEL_SHARE * 100}%` }}>
              <span className="nums font-display text-xl leading-none font-medium sm:text-2xl">{cause.share}%</span>
              <span className="text-sm leading-none text-muted sm:text-base">{cause.label}</span>
            </p>
          </div>
        ))}
      </figcaption>
    </figure>
  )
}
