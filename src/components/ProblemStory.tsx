'use client'

import { useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { MOTION_QUERY, gsap, useGSAP } from '@/lib/gsap'
import { CAUSE_SQUARES } from '@/lib/story'
import { between, placeSquare, staggered } from '@/lib/squares'
import { AgreementTrack, CauseBars } from './CausePicture'
import { SectionIntro } from './SectionIntro'

/** The labels appear once the bars are this far apart. */
const LABELS_AT = 0.75

/** A picture starts to move once all of it is on screen, and is done before the section sits in the middle of it. */
const SCROLL_LENGTH = { most: 160, shareOfWindow: 0.17 } as const
const whenVisible = (trigger: string) => ({
  trigger,
  start: 'clamp(bottom bottom)',
  end: () => `+=${Math.min(SCROLL_LENGTH.most, window.innerHeight * SCROLL_LENGTH.shareOfWindow)}`,
  scrub: 0.4,
  invalidateOnRefresh: true,
})

/** Moves the squares from a single block (0) to their three bars (1). */
function sorter(figure: Element | null | undefined): (progress: number) => void {
  const elements = CAUSE_SQUARES.map(({ id }) => figure?.querySelector(`[data-cause-square="${id}"]`) ?? null)
  return (progress) =>
    CAUSE_SQUARES.forEach(({ together, apart }, index) =>
      placeSquare(elements[index], between({ from: together, to: apart }, staggered(progress, index, CAUSE_SQUARES.length))),
    )
}

interface StepProps {
  readonly look: string
  readonly title: string
  readonly text: string
  readonly children: ReactNode
}

/** Text on top, its picture right below, both in one box. */
function Step({ look, title, text, children }: StepProps) {
  return (
    <div className={`flex flex-col justify-between gap-7 p-6 sm:p-7 ${look}`}>
      <div>
        <h3 className="text-xl sm:text-2xl">{title}</h3>
        <p className="mt-2 max-w-[60ch] leading-relaxed text-muted">{text}</p>
      </div>
      {children}
    </div>
  )
}

/** Opens the page's argument: ratings disagree, and mostly because of measurement. Both steps fit on one screen. */
export function ProblemStory() {
  const root = useRef<HTMLDivElement>(null)
  const [isSorted, setIsSorted] = useState(true)

  useGSAP(
    () => {
      gsap.matchMedia(root).add(MOTION_QUERY, () => {
        const sort = sorter(root.current?.querySelector('[data-bars]'))
        const clock = { progress: 0 }
        sort(0)
        setIsSorted(false)
        gsap.fromTo(
          '[data-agreement]',
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, ease: 'none', scrollTrigger: whenVisible('[data-track]') },
        )
        gsap.to(clock, {
          progress: 1,
          ease: 'none',
          onUpdate: () => {
            sort(clock.progress)
            setIsSorted(clock.progress > LABELS_AT)
          },
          scrollTrigger: whenVisible('[data-bars]'),
        })
        return () => {
          sort(1)
          setIsSorted(true)
        }
      })
    },
    { scope: root },
  )

  return (
    <section id="problem" className="shell py-12 sm:py-16">
      <SectionIntro title="ESG ratings disagree. Here is why.">
        Look up how sustainable a company is, and the next agency gives it a different grade.
      </SectionIntro>

      <div ref={root} className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Step
          look="band band-deep"
          title="Six agencies, six answers"
          text="Researchers compared six large rating agencies. On average, their ratings correlate at 0.54."
        >
          <div data-track>
            <AgreementTrack />
          </div>
        </Step>
        <Step
          look="card"
          title="Most of it is how they measure"
          text="Picture the whole disagreement as 100 squares. More than half come from measuring the same thing in different ways."
        >
          <div data-bars>
            <CauseBars isSorted={isSorted} />
          </div>
        </Step>
      </div>
      <p className="mt-4 text-sm text-muted">
        Berg, Kölbel and Rigobon,{' '}
        <a className="link" href="https://doi.org/10.1093/rof/rfac033" target="_blank" rel="noopener noreferrer">
          Aggregate Confusion: The Divergence of ESG Ratings
        </a>
        , Review of Finance, 2022.
      </p>
    </section>
  )
}
