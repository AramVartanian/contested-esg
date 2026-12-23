'use client'

import { useRef, useState } from 'react'

import { MOTION_QUERY, gsap, useGSAP } from '@/lib/gsap'
import { CHOICES, FULL_GRID, GRIDS, GROWTH_SQUARES, PITCH, COMPACT_QUERY, SCENE_QUERY, SQUARE, countOf, framing } from '@/lib/story'
import { between, cameraAt, easeInOut, placeSquare } from '@/lib/squares'
import { SectionIntro } from './SectionIntro'

const MOVE = 0.6
const HOLD = 0.5
const COUNT_FLIPS_AT = 0.35
const DURATION = CHOICES.length + HOLD

/** Draws the field at any moment. Choice number n is made between second n and n + MOVE. */
function grower(root: Element | null): (time: number) => void {
  const camera = root?.querySelector('[data-zoom]')
  const steps = CHOICES.map((_, index) =>
    GROWTH_SQUARES.filter(({ step }) => step === index + 1).map((square) => ({
      square,
      element: root?.querySelector(`[data-square="${square.id}"]`) ?? null,
    })),
  )
  const shares = steps.map(() => -1)
  return (time) => {
    steps.forEach((squares, index) => {
      const share = easeInOut((time - index) / MOVE)
      if (share === shares[index]) return
      shares[index] = share
      squares.forEach(({ square, element }) => {
        placeSquare(element, between({ from: square.from, to: square.at }, share))
        element?.setAttribute('opacity', share.toFixed(3))
      })
    })
    const current = Math.max(0, Math.min(CHOICES.length - 1, Math.floor(time)))
    camera?.setAttribute('transform', cameraAt(framing(GRIDS[current]), framing(GRIDS[current + 1]), easeInOut((time - current) / MOVE)))
  }
}

/** One choice at a time, one square becomes 144. */
export function GrowthStory() {
  const root = useRef<HTMLDivElement>(null)
  /** How many choices have been made. All of them until the scene takes over. */
  const [made, setMade] = useState<number>(CHOICES.length)

  useGSAP(
    () => {
      gsap.matchMedia(root).add({ isScene: SCENE_QUERY, isCompact: COMPACT_QUERY, isMoving: MOTION_QUERY }, (context) => {
        const { isScene, isCompact } = context.conditions ?? {}
        const show = grower(root.current)
        const clock = { time: 0 }
        const update = () => {
          show(clock.time)
          setMade(Math.max(0, Math.min(CHOICES.length, Math.floor(clock.time + 1 - COUNT_FLIPS_AT))))
        }
        const growth = gsap.to(clock, {
          time: DURATION,
          ease: 'none',
          onUpdate: update,
          scrollTrigger: {
            scrub: 0.4,
            ...(isScene && { trigger: root.current, start: 'top top', end: 'bottom bottom' }),
            ...(isCompact && { trigger: '[data-track]', start: 'top 64px', end: 'bottom bottom' }),
            // Too low to hold anything in place: the field grows while it passes.
            ...(!isScene && !isCompact && { trigger: '[data-field]', start: 'top 85%', end: 'center 40%' }),
          },
        })
        update()
        const showAll = () => growth.progress(1)
        window.addEventListener('beforeprint', showAll)
        return () => {
          window.removeEventListener('beforeprint', showAll)
          show(DURATION)
          setMade(CHOICES.length)
        }
      })
    },
    { scope: root },
  )

  return (
    <section id="method" className="shell pt-12 sm:pt-16 scene:pt-0">
      <div ref={root} className="scene:h-[330vh]">
        <div className="scene:sticky scene:top-16 scene:flex scene:h-[calc(100dvh-4rem)] scene:flex-col scene:justify-center">
          <SectionIntro title="Don’t pick a formula. Run them all.">
            Every score hides five choices. Each has two to four fair answers, so we ran every combination.
          </SectionIntro>
          <div data-track className="mt-8 low:mt-6 compact:mt-2 compact:h-[275svh]">
            <div className="grid gap-10 compact:sticky compact:top-16 compact:h-[calc(100svh-4rem)] compact:content-center compact:gap-6 lg:grid-cols-2 lg:items-start lg:gap-14">
              <div data-field className="frame p-4 sm:p-6 lg:order-2">
                <p className="nums font-display text-[clamp(3rem,5vw,4rem)] leading-none font-medium tracking-[-0.04em]">
                  <span aria-hidden="true">{countOf(GRIDS[made])}</span>
                  <span className="sr-only">{countOf(FULL_GRID)}</span>
                  <span className="ml-3 text-xl font-normal tracking-normal text-muted">{made === 0 ? 'formula' : 'formulas'}</span>
                </p>
                <svg
                  viewBox={`0 0 ${FULL_GRID.columns * PITCH} ${FULL_GRID.rows * PITCH}`}
                  aria-hidden="true"
                  className="mt-4 block w-full overflow-hidden compact:mt-4 compact:max-w-[76svh]"
                >
                  <g data-zoom>
                    {GROWTH_SQUARES.map((square) => (
                      <rect
                        key={square.id}
                        data-square={square.id}
                        width={SQUARE}
                        height={SQUARE}
                        rx="1.5"
                        transform={`translate(${square.at.x} ${square.at.y})`}
                        style={{ fill: square.isImproved ? 'var(--improved)' : 'var(--stands)' }}
                      />
                    ))}
                  </g>
                </svg>
              </div>
              <ol className="gap-x-8 sm:max-lg:grid sm:max-lg:grid-cols-2 lg:order-1">
                {CHOICES.map((choice, index) => (
                  <li
                    key={choice.question}
                    data-made={index < made}
                    className="choice flex items-baseline justify-between gap-6 border-b border-line py-3 low:py-1.5 compact:max-sm:py-1.5"
                  >
                    <div>
                      <h3 className="font-sans text-base font-medium sm:text-lg">{choice.question}</h3>
                      <p className="mt-0.5 text-sm text-muted compact:[@media(max-height:47rem)]:hidden">{choice.options.join(', ')}</p>
                    </div>
                    <span className="nums shrink-0 font-display text-xl">×{choice.options.length}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
