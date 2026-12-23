'use client'

import { useRef } from 'react'

import { COMPANY_COUNT } from '@/lib/formulas'
import { MOTION_QUERY, gsap, useGSAP } from '@/lib/gsap'
import { HERO_INDEX, HERO_STEPS } from '@/lib/hero-ranking'
import { easeInOut } from '@/lib/squares'

const [FIRST, LAST] = HERO_STEPS
const GAP_SHARE = 0.22
const CORNER_SHARE = 0.18
const MIN_PITCH = 4
const PHONE_WIDTH = 640
const FADE = { top: 0.2, foot: 0.08 } as const
const MARKED_ALPHA = 0.85
/** The orange column arrives before the panel has scrolled away. */
const TRAVEL_SHARE = 0.6

interface Layout {
  readonly slot: number
  readonly pitch: number
  readonly across: number
}

function layOut(width: number, height: number): Layout {
  const slot = width / COMPANY_COUNT
  const pitch = Math.max(MIN_PITCH, Math.floor(Math.min(slot / (width < PHONE_WIDTH ? 3 : 4), height / COMPANY_COUNT)))
  return { slot, pitch, across: Math.max(2, Math.floor(slot / pitch) - 1) }
}

/**
 * 18 companies as 18 columns behind the headline, tallest first. Nothing moves until the visitor scrolls:
 * then the orange column goes from first to last. Decoration, so hidden from screen readers.
 */
export function RankingField({ className }: { className: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useGSAP(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const style = getComputedStyle(canvas)
    const plain = style.getPropertyValue('--stands-on-panel')
    const marked = style.getPropertyValue('--improved-on-panel')
    const clock = { progress: 0 }

    const draw = () => {
      const { clientWidth: width, clientHeight: height } = canvas
      const { slot, pitch, across } = layOut(width, height)
      const square = pitch - Math.max(1, Math.round(pitch * GAP_SHARE))
      const share = easeInOut(clock.progress)
      context.clearRect(0, 0, width, height)

      const drawColumn = (index: number) => {
        const position = FIRST.positions[index] + (LAST.positions[index] - FIRST.positions[index]) * share
        const isMarked = index === HERO_INDEX
        const left = Math.round(position * slot + (slot - across * pitch + (pitch - square)) / 2)
        const rows = Math.max(1, Math.round(COMPANY_COUNT - position))
        context.fillStyle = isMarked ? marked : plain
        for (let row = 0; row < rows; row += 1) {
          context.globalAlpha = isMarked ? MARKED_ALPHA : FADE.foot + (FADE.top - FADE.foot) * (row / rows)
          for (let column = 0; column < across; column += 1) {
            context.beginPath()
            context.roundRect(left + column * pitch, height - (row + 1) * pitch, square, square, square * CORNER_SHARE)
            context.fill()
          }
        }
      }
      FIRST.positions.forEach((_, index) => index !== HERO_INDEX && drawColumn(index))
      drawColumn(HERO_INDEX)
    }

    const resizing = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      draw()
    })
    resizing.observe(canvas)

    gsap.matchMedia().add(MOTION_QUERY, () => {
      const panel = canvas.parentElement
      gsap.to(clock, {
        progress: 1,
        ease: 'none',
        onUpdate: draw,
        scrollTrigger: {
          start: 0,
          end: () => (panel?.offsetHeight ?? window.innerHeight) * TRAVEL_SHARE,
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      })
    })
    return () => resizing.disconnect()
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none block w-full ${className}`} />
}
