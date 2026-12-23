/**
 * Moves many small SVG squares without measuring them. GSAP only supplies the time: letting it
 * own the transforms makes it measure every square once, which blocks slow phones.
 */
import type { Point } from './story'

export interface Move {
  readonly from: Point
  readonly to: Point
}

/** Share of a staggered move that one square spends travelling. The rest is the stagger. */
const TRAVEL = 0.58

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value))
const mix = (from: number, to: number, share: number): number => from + (to - from) * share

export const easeInOut = (share: number): number => {
  const t = clamp01(share)
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
}

/** How far one square of a staggered group has travelled when the group is at `progress`. */
export const staggered = (progress: number, index: number, count: number): number =>
  easeInOut((clamp01(progress) - (index / Math.max(1, count - 1)) * (1 - TRAVEL)) / TRAVEL)

export const between = ({ from, to }: Move, share: number): Point => ({ x: mix(from.x, to.x, share), y: mix(from.y, to.y, share) })

export function placeSquare(element: Element | null, { x, y }: Point): void {
  element?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`)
}

interface Frame extends Point {
  readonly scale: number
}

/** The camera between two framings, as an SVG transform. */
export const cameraAt = (from: Frame, to: Frame, share: number): string =>
  `translate(${mix(from.x, to.x, share).toFixed(3)} ${mix(from.y, to.y, share).toFixed(3)}) scale(${mix(from.scale, to.scale, share).toFixed(4)})`
