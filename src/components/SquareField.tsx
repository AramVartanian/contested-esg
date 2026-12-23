'use client'

import { useState } from 'react'
import type { PointerEvent } from 'react'

import {
  COMPANY_COUNT,
  FORMULA_COUNT,
  IMPROVED,
  describeFormula,
  formulaAt,
  formulasAtPlace,
  ordinal,
} from '@/lib/formulas'
import type { Company } from '@/lib/formulas'

const AXIS_PLACES = [1, 6, 12, COMPANY_COUNT] as const
const PITCH = 10
const SIZE = 8
const MAX_STAGGER_MS = 220

/** Squares per row inside one place, and the gap between two places. */
const WIDE = { across: 3, gap: 5 } as const
const PHONE = { across: 2, gap: 3 } as const
type Layout = typeof WIDE | typeof PHONE

const columnWidth = (layout: Layout): number => layout.across * PITCH + layout.gap

interface Square {
  /** Index of the formula it stands for. */
  readonly id: number
  readonly x: number
  readonly y: number
  readonly isImproved: boolean
}

/** Just enough room for the company's tallest pile. */
function fieldHeight(company: Company, layout: Layout): number {
  const piles = Array.from({ length: COMPANY_COUNT }, (_, column) => company.places.filter((place) => Math.floor(place) - 1 === column).length)
  return Math.ceil(Math.max(...piles) / layout.across) * PITCH
}

/** Piles the 144 squares by place, the two kinds of grading kept together inside each pile. */
function layOut(company: Company, layout: Layout): readonly Square[] {
  const height = fieldHeight(company, layout)
  const squares = Array.from({ length: FORMULA_COUNT }, (_, id) => ({
    id,
    column: Math.floor(company.places[id]) - 1,
    isImproved: formulaAt(id).direction === IMPROVED,
  }))
  return Array.from({ length: COMPANY_COUNT }, (_, column) =>
    squares
      .filter((square) => square.column === column)
      .toSorted((a, b) => Number(a.isImproved) - Number(b.isImproved) || a.id - b.id)
      .map(({ id, isImproved }, order) => ({
        id,
        isImproved,
        x: column * columnWidth(layout) + layout.gap / 2 + (order % layout.across) * PITCH,
        y: height - PITCH - Math.floor(order / layout.across) * PITCH,
      })),
  )
    .flat()
    .toSorted((a, b) => a.id - b.id)
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className={`size-2.5 rounded-[2px] ${className}`} />
      {label}
    </span>
  )
}

interface SquaresProps {
  readonly company: Company
  readonly layout: Layout
  readonly className: string
  readonly pointed: number | null
  readonly onPoint: (formula: number | null) => void
}

function Squares({ company, layout, className, pointed, onPoint }: SquaresProps) {
  const handlePointer = (event: PointerEvent<SVGSVGElement>) => {
    const formula = event.target instanceof SVGElement ? event.target.dataset.formula : undefined
    onPoint(formula === undefined ? null : Number(formula))
  }

  return (
    <svg
      viewBox={`0 0 ${COMPANY_COUNT * columnWidth(layout)} ${fieldHeight(company, layout)}`}
      className={`block w-full ${className}`}
      onPointerOver={handlePointer}
      onPointerLeave={() => onPoint(null)}
    >
      {layOut(company, layout).map((square) => (
        <rect
          key={square.id}
          data-formula={square.id}
          width={SIZE}
          height={SIZE}
          rx="1.5"
          className="square"
          fill={square.isImproved ? 'var(--improved)' : 'var(--stands)'}
          opacity={pointed === null || pointed === square.id ? 1 : 0.45}
          style={{
            transform: `translate(${square.x}px, ${square.y}px)`,
            transitionDelay: `${(square.id / FORMULA_COUNT) * MAX_STAGGER_MS}ms, 0ms`,
          }}
        />
      ))}
    </svg>
  )
}

/** One square per formula, piled at the place it gives the company. */
export function SquareField({ company }: { company: Company }) {
  const [pointed, setPointed] = useState<number | null>(null)
  const first = formulasAtPlace(company, 1)
  const last = formulasAtPlace(company, COMPANY_COUNT)

  return (
    <div>
      <div
        role="img"
        aria-label={`${company.name}: ${FORMULA_COUNT} squares, one per formula, piled by the place each formula gives it among ${COMPANY_COUNT} companies. First under ${first}, last under ${last}.`}
      >
        <Squares company={company} layout={PHONE} className="sm:hidden" pointed={pointed} onPoint={setPointed} />
        <Squares company={company} layout={WIDE} className="max-sm:hidden" pointed={pointed} onPoint={setPointed} />
      </div>

      <div aria-hidden="true" className="nums relative mt-2 h-6 border-t border-line pt-2 text-sm text-muted">
        {AXIS_PLACES.map((place) => (
          <span key={place} className="absolute -translate-x-1/2" style={{ left: `${((place - 0.5) / COMPANY_COUNT) * 100}%` }}>
            {ordinal(place)}
          </span>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 text-sm text-muted">
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <Legend className="bg-stands" label="Graded on where it stands" />
          <Legend className="bg-improved" label="Graded on how it improved" />
        </p>
        <p className="hidden min-h-5 pointer-fine:block">
          {pointed === null
            ? 'Point at a square to read its formula.'
            : `${describeFormula(formulaAt(pointed))}: ${ordinal(company.places[pointed])}`}
        </p>
      </div>
    </div>
  )
}
