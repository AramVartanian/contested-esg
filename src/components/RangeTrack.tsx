import { COMPANY_COUNT } from '@/lib/formulas'

export const AXIS_PLACES = [1, 6, 12, COMPANY_COUNT] as const

/** How far along the axis a place sits, 0 for first and 100 for last. */
export const placeToPercent = (place: number): number => ((place - 1) / (COMPANY_COUNT - 1)) * 100

interface RangeTrackProps {
  readonly q1: number
  readonly q3: number
  readonly best?: number
  readonly worst?: number
  /** Place under the current formula, drawn as a marker. */
  readonly place?: number
  readonly isReference?: boolean
  readonly isStrong?: boolean
}

/** Thin line: every place. Thick bar: the middle half. Marker: one formula. */
export function RangeTrack({ q1, q3, best, worst, place, isReference = false, isStrong = false }: RangeTrackProps) {
  const barLook = isReference ? 'border border-ink/50' : isStrong ? 'bg-improved' : 'bg-stands/65'

  return (
    <div className="relative h-8" aria-hidden="true">
      {AXIS_PLACES.map((axisPlace) => (
        <span key={axisPlace} className="absolute inset-y-0 w-px bg-line" style={{ left: `${placeToPercent(axisPlace)}%` }} />
      ))}
      {best !== undefined && worst !== undefined && (
        <span
          className="absolute top-1/2 h-px bg-ink/60"
          style={{ left: `${placeToPercent(best)}%`, width: `${placeToPercent(worst) - placeToPercent(best)}%` }}
        />
      )}
      <span
        className={`absolute top-1/2 h-2.5 -translate-y-1/2 rounded-[3px] ${barLook}`}
        style={{ left: `${placeToPercent(q1)}%`, width: `${placeToPercent(q3) - placeToPercent(q1)}%` }}
      />
      {place !== undefined && (
        <span
          className="rank-mark absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-[3px] bg-ink ring-2 ring-surface"
          style={{ left: `${placeToPercent(place)}%` }}
        />
      )}
    </div>
  )
}
