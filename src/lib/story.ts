/** Numbers and layouts behind the disagreement and the 144 formulas. */

/** The held scene only runs where there is room for it and motion is welcome. Same query as the `scene` variant in globals.css. */
export const SCENE_QUERY = '(min-width: 64rem) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)'

/** Narrower windows hold only the square field in place. Same query as the `compact` variant in globals.css. */
export const COMPACT_QUERY = '(max-width: 63.99rem) and (min-height: 36rem) and (prefers-reduced-motion: no-preference)'

export const PITCH = 10
export const SQUARE = 8

export interface Point {
  readonly x: number
  readonly y: number
}

/** Average correlation between the ratings of six agencies (Berg, Kölbel and Rigobon, 2022). */
export const AGREEMENT = 0.54

/** Share of the disagreement in percent, from the same paper. */
export const CAUSES = [
  { id: 'measurement', share: 56, label: 'How they measure the same thing' },
  { id: 'scope', share: 38, label: 'What they include' },
  { id: 'weights', share: 6, label: 'How they weight it' },
] as const
export type CauseId = (typeof CAUSES)[number]['id']

/** Every cause is one bar, two squares high, so the bars share a left edge and their lengths compare. All shares are even, so every bar is full. */
const BAR_HIGH = 2
const BAR_HEIGHT = BAR_HIGH * PITCH
/** Room above each bar for its number and label. */
const LABEL_HEIGHT = 26
export const CAUSE_ROW = LABEL_HEIGHT + BAR_HEIGHT
export const CAUSE_FIELD = { width: (CAUSES[0].share / BAR_HIGH) * PITCH, height: CAUSES.length * CAUSE_ROW } as const
export const CAUSE_LABEL_SHARE = LABEL_HEIGHT / CAUSE_ROW
const BLOCK_ACROSS = 20
const BLOCK_LEFT = (CAUSE_FIELD.width - BLOCK_ACROSS * PITCH) / 2
const BLOCK_TOP = (CAUSE_FIELD.height - (100 / BLOCK_ACROSS) * PITCH) / 2

export interface CauseSquare {
  readonly id: number
  readonly cause: CauseId
  readonly together: Point
  readonly apart: Point
}

/** 100 squares, first as one block, then as one bar per cause. */
export const CAUSE_SQUARES: readonly CauseSquare[] = CAUSES.flatMap((cause, row) => {
  const before = CAUSES.slice(0, row).reduce((sum, { share }) => sum + share, 0)
  return Array.from({ length: cause.share }, (_, order) => {
    const id = before + order
    return {
      id,
      cause: cause.id,
      together: { x: BLOCK_LEFT + (id % BLOCK_ACROSS) * PITCH, y: BLOCK_TOP + Math.floor(id / BLOCK_ACROSS) * PITCH },
      apart: {
        x: Math.floor(order / BAR_HIGH) * PITCH,
        y: row * CAUSE_ROW + LABEL_HEIGHT + (order % BAR_HIGH) * PITCH,
      },
    }
  })
})

/** The choices in the order the scene adds them. Each one multiplies the squares along one side. */
export const CHOICES = [
  { question: 'What do you divide by?', options: ['Revenue', 'Assets', 'Cash flow'], side: 'columns' },
  { question: 'Do you grade standing or progress?', options: ['Where it stands', 'How it improved'], side: 'columns' },
  { question: 'Which years count?', options: ['Latest year', 'Three-year average'], side: 'rows' },
  { question: 'How does a number become a grade?', options: ['By rank', 'Plain scale', 'Log scale'], side: 'columns' },
  { question: 'What counts most?', options: ['All equal', 'Environment', 'Social', 'Governance'], side: 'rows' },
] as const

export interface Grid {
  readonly columns: number
  readonly rows: number
}

function grow(grid: Grid, choice: (typeof CHOICES)[number]): Grid {
  const factor = choice.options.length
  if (choice.side === 'columns') return { ...grid, columns: grid.columns * factor }
  return { ...grid, rows: grid.rows * factor }
}

/** Grid size before the first choice and after each one: 1, 3, 6, 12, 36, 144 squares. */
export const GRIDS: readonly Grid[] = CHOICES.reduce<readonly Grid[]>(
  (grids, choice) => [...grids, grow(grids[grids.length - 1], choice)],
  [{ columns: 1, rows: 1 }],
)
export const FULL_GRID = GRIDS[GRIDS.length - 1]
export const countOf = (grid: Grid): number => grid.columns * grid.rows

const FIRST_IMPROVED_COLUMN = 3
const COLUMNS_PER_DIRECTION_PAIR = 6

export interface GrowthSquare {
  readonly id: number
  /** The choice that created the square. 0 is the one square we start with. */
  readonly step: number
  readonly at: Point
  /** The square it splits off from. */
  readonly from: Point
  readonly isImproved: boolean
}

export const GROWTH_SQUARES: readonly GrowthSquare[] = Array.from({ length: countOf(FULL_GRID) }, (_, id) => {
  const column = id % FULL_GRID.columns
  const row = Math.floor(id / FULL_GRID.columns)
  const step = GRIDS.findIndex((grid) => column < grid.columns && row < grid.rows)
  const parent = GRIDS[Math.max(0, step - 1)]
  return {
    id,
    step,
    at: { x: column * PITCH, y: row * PITCH },
    from: { x: (column % parent.columns) * PITCH, y: (row % parent.rows) * PITCH },
    isImproved: column % COLUMNS_PER_DIRECTION_PAIR >= FIRST_IMPROVED_COLUMN,
  }
})

const MAX_ZOOM = 5

/** Zoom and offset that centre a grid of this size in the full field. */
export function framing(grid: Grid): Point & { readonly scale: number } {
  const width = FULL_GRID.columns * PITCH
  const height = FULL_GRID.rows * PITCH
  const scale = Math.min(MAX_ZOOM, width / (grid.columns * PITCH), height / (grid.rows * PITCH))
  return { scale, x: (width - grid.columns * PITCH * scale) / 2, y: (height - grid.rows * PITCH * scale) / 2 }
}
